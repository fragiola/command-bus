import type { AbortReason, CommandEvent } from "@fragiola/command-bus-react";
import { useEffect, useRef, useState } from "react";
import { command } from "./command";
import { styles } from "./styles";

type Status = "running" | "done" | "failed" | "aborted" | "unhandled";

interface Entry {
    id: number;
    command: string;
    payload: unknown;
    status: Status;
    reason?: AbortReason;
}

/** How many entries the log keeps. */
const LIMIT = 40;

/** A payload on one line: `id: t2, to: doing`. */
function summary(payload: unknown): string {
    if (payload === undefined || payload === null) return "";
    if (typeof payload !== "object") return String(payload);
    return Object.entries(payload)
        .map(([key, value]) => `${key}: ${value}`)
        .join(", ");
}

const OUTCOME: Record<
    Exclude<CommandEvent["type"], "start" | "replaced">,
    Status
> = {
    success: "done",
    error: "failed",
    abort: "aborted",
    unhandled: "unhandled",
};

/**
 * Every command of the app, as the bus reports it. `command.on` is one listener for all of them:
 * the panel knows no command by name and needs no change when one is added.
 */
function useActivity(): Entry[] {
    const [entries, setEntries] = useState<Entry[]>([]);
    const count = useRef(0);

    useEffect(
        () =>
            command.on((event) => {
                if (event.type === "replaced") return;
                const { type, payload, reason } = event;
                const id = ++count.current;

                setEntries((log) => {
                    if (type === "start") {
                        const entry: Entry = {
                            id,
                            command: event.command,
                            payload,
                            status: "running",
                        };
                        return [entry, ...log].slice(0, LIMIT);
                    }

                    const status = OUTCOME[type];
                    // the entry of this call: the events of a call carry the same payload
                    const running = log.find(
                        (entry) =>
                            entry.status === "running" &&
                            entry.command === event.command &&
                            entry.payload === payload,
                    );
                    if (running) {
                        return log.map((entry) =>
                            entry === running
                                ? { ...entry, status, reason }
                                : entry,
                        );
                    }
                    // it never started: dropped, cancelled while it waited, or without a handler
                    const entry: Entry = {
                        id,
                        command: event.command,
                        payload,
                        status,
                        reason,
                    };
                    return [entry, ...log].slice(0, LIMIT);
                });
            }),
        [],
    );

    return entries;
}

export function Activity() {
    const entries = useActivity();

    return (
        <section data-testid="card" className={styles.activity}>
            <header className={styles.panelHeader}>
                <h2 className={styles.title}>Activity</h2>
                {/* with no argument, cancel aborts everything running or waiting in the bus */}
                <button
                    type="button"
                    className={styles.quiet}
                    onClick={() => command.cancel()}
                >
                    Cancel pending
                </button>
            </header>
            <div role="log" aria-label="Activity" className={styles.log}>
                {entries.length === 0 && (
                    <p className={styles.hint}>
                        Every command shows here, whoever sent it.
                    </p>
                )}
                <ol className={styles.entries}>
                    {entries.map((entry) => (
                        <li key={entry.id} className={styles.entry}>
                            <span className={styles.entryName}>
                                {entry.command}
                            </span>
                            <span
                                data-status={entry.status}
                                className={styles.entryStatus}
                            >
                                {entry.status === "aborted"
                                    ? `aborted: ${entry.reason}`
                                    : entry.status}
                            </span>
                            <span className={styles.entryPayload}>
                                {summary(entry.payload)}
                            </span>
                        </li>
                    ))}
                </ol>
            </div>
        </section>
    );
}
