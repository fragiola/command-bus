import {
    ChangeDetectionStrategy,
    Component,
    DestroyRef,
    inject,
    signal,
} from "@angular/core";
import type { AbortReason, CommandEvent } from "@fragiola/command-bus-angular";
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

const OUTCOME: Record<
    Exclude<CommandEvent["type"], "start" | "replaced">,
    Status
> = {
    success: "done",
    error: "failed",
    abort: "aborted",
    unhandled: "unhandled",
};

@Component({
    selector: "example-activity",
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: { class: "contents" },
    template: `
        <section data-testid="card" [class]="styles.activity">
            <header [class]="styles.panelHeader">
                <h2 [class]="styles.title">Activity</h2>
                <!-- with no argument, cancel aborts everything running or waiting in the bus -->
                <button type="button" [class]="styles.quiet" (click)="command.cancel()">
                    Cancel pending
                </button>
            </header>
            <div role="log" aria-label="Activity" [class]="styles.log">
                @if (entries().length === 0) {
                    <p [class]="styles.hint">Every command shows here, whoever sent it.</p>
                }
                <ol [class]="styles.entries">
                    @for (entry of entries(); track entry.id) {
                        <li [class]="styles.entry">
                            <span [class]="styles.entryName">{{ entry.command }}</span>
                            <span [attr.data-status]="entry.status" [class]="styles.entryStatus">{{
                                entry.status === "aborted"
                                    ? "aborted: " + entry.reason
                                    : entry.status
                            }}</span>
                            <span [class]="styles.entryPayload">{{ summary(entry.payload) }}</span>
                        </li>
                    }
                </ol>
            </div>
        </section>
    `,
})
export class Activity {
    protected readonly styles = styles;
    protected readonly command = command;
    protected readonly entries = signal<Entry[]>([]);
    private count = 0;

    constructor() {
        // Every command of the app, as the bus reports it. `command.on` is one listener for all
        // of them: the panel knows no command by name and needs no change when one is added.
        inject(DestroyRef).onDestroy(command.on((event) => this.report(event)));
    }

    private report(event: CommandEvent): void {
        const { type, payload, reason } = event;
        if (type === "replaced") return;
        const id = ++this.count;

        this.entries.update((log) => {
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
                    entry === running ? { ...entry, status, reason } : entry,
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
    }

    /** A payload on one line: `id: t2, to: doing`. */
    protected summary(payload: unknown): string {
        if (payload === undefined || payload === null) return "";
        if (typeof payload !== "object") return String(payload);
        return Object.entries(payload)
            .map(([key, value]) => `${key}: ${value}`)
            .join(", ");
    }
}
