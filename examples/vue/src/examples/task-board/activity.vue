<script setup lang="ts">
import type { AbortReason, CommandEvent } from "@fragiola/command-bus-vue";
import { onUnmounted, shallowRef } from "vue";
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

// A shallow ref: the entries hold the payloads as the bus sent them, never a reactive copy, so
// the events of a call find their entry by the payload they share.
const entries = shallowRef<Entry[]>([]);
let count = 0;

// Every command of the app, as the bus reports it. `command.on` is one listener for all of them:
// the panel knows no command by name and needs no change when one is added.
const stop = command.on((event) => {
    if (event.type === "replaced") return;
    const { type, payload, reason } = event;
    const log = entries.value;

    if (type !== "start") {
        // the entry of this call: the events of a call carry the same payload
        const running = log.find(
            (entry) =>
                entry.status === "running" &&
                entry.command === event.command &&
                entry.payload === payload,
        );
        if (running) {
            entries.value = log.map((entry) =>
                entry === running
                    ? { ...entry, status: OUTCOME[type], reason }
                    : entry,
            );
            return;
        }
    }

    // it starts, or it never started: dropped, cancelled while it waited, or without a handler
    const entry: Entry = {
        id: ++count,
        command: event.command,
        payload,
        status: type === "start" ? "running" : OUTCOME[type],
        reason,
    };
    entries.value = [entry, ...log].slice(0, LIMIT);
});
onUnmounted(stop);
</script>

<template>
    <section data-testid="card" :class="styles.activity">
        <header :class="styles.panelHeader">
            <h2 :class="styles.title">Activity</h2>
            <!-- with no argument, cancel aborts everything running or waiting in the bus -->
            <button
                type="button"
                :class="styles.quiet"
                @click="command.cancel()"
            >
                Cancel pending
            </button>
        </header>
        <div role="log" aria-label="Activity" :class="styles.log">
            <p v-if="entries.length === 0" :class="styles.hint">
                Every command shows here, whoever sent it.
            </p>
            <ol :class="styles.entries">
                <li
                    v-for="entry in entries"
                    :key="entry.id"
                    :class="styles.entry"
                >
                    <span :class="styles.entryName">{{ entry.command }}</span>
                    <span
                        :data-status="entry.status"
                        :class="styles.entryStatus"
                    >
                        {{
                            entry.status === "aborted"
                                ? `aborted: ${entry.reason}`
                                : entry.status
                        }}
                    </span>
                    <span :class="styles.entryPayload">
                        {{ summary(entry.payload) }}
                    </span>
                </li>
            </ol>
        </div>
    </section>
</template>
