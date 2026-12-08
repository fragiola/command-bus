<!--
    Every command of the app, as the bus reports it. `command.on` is one listener for all of them:
    the panel knows no command by name and needs no change when one is added.
-->
<script lang="ts">
    import type {
        AbortReason,
        CommandEvent,
    } from "@fragiola/command-bus-svelte";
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

    /** A payload on one line: `id: t2, to: doing`. */
    function summary(payload: unknown): string {
        if (payload === undefined || payload === null) return "";
        if (typeof payload !== "object") return String(payload);
        return Object.entries(payload)
            .map(([key, value]) => `${key}: ${value}`)
            .join(", ");
    }

    // raw: an entry keeps the payload object the bus sent, which is how a call is told from another
    let entries = $state.raw<Entry[]>([]);
    let count = 0;

    function record(event: CommandEvent) {
        if (event.type === "replaced") return;
        const { type, payload, reason } = event;

        if (type !== "start") {
            const status = OUTCOME[type];
            // the entry of this call: the events of a call carry the same payload
            const running = entries.find(
                (entry) =>
                    entry.status === "running" &&
                    entry.command === event.command &&
                    entry.payload === payload,
            );
            if (running) {
                entries = entries.map((entry) =>
                    entry === running ? { ...entry, status, reason } : entry,
                );
                return;
            }
        }

        // a call that starts, or one that never did: dropped, cancelled while it waited, or
        // without a handler
        const entry: Entry = {
            id: ++count,
            command: event.command,
            payload,
            status: type === "start" ? "running" : OUTCOME[type],
            reason,
        };
        entries = [entry, ...entries].slice(0, LIMIT);
    }

    // listening from the mount to the unmount: `on` returns what stops it
    $effect(() => command.on(record));
</script>

<section data-testid="card" class={styles.activity}>
    <header class={styles.panelHeader}>
        <h2 class={styles.title}>Activity</h2>
        <!-- with no argument, cancel aborts everything running or waiting in the bus -->
        <button
            type="button"
            class={styles.quiet}
            onclick={() => command.cancel()}
        >
            Cancel pending
        </button>
    </header>
    <div role="log" aria-label="Activity" class={styles.log}>
        {#if entries.length === 0}
            <p class={styles.hint}>
                Every command shows here, whoever sent it.
            </p>
        {/if}
        <ol class={styles.entries}>
            {#each entries as entry (entry.id)}
                <li class={styles.entry}>
                    <span class={styles.entryName}>{entry.command}</span>
                    <span data-status={entry.status} class={styles.entryStatus}>
                        {entry.status === "aborted"
                            ? `aborted: ${entry.reason}`
                            : entry.status}
                    </span>
                    <span class={styles.entryPayload}>
                        {summary(entry.payload)}
                    </span>
                </li>
            {/each}
        </ol>
    </div>
</section>
