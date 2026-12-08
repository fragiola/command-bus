<script setup lang="ts">
import { isAborted } from "@fragiola/command-bus-vue";
import { computed, ref } from "vue";
import { sleep } from "../_kit/sleep";
import { actions, command, useHandle, useTransition } from "./command";
import { type Metric, readings } from "./data";
import { styles } from "./styles";

const props = defineProps<{ metric: Metric }>();
// a widget is keyed by its metric: it has the same one for life
const { id, label } = props.metric;

/** How long the fake server takes to answer a refresh. */
const REFRESH_MS = 900;

const refreshes = ref(0);
const cancelled = ref(false);

// the default transition key of a scoped command: [command, instanceId]
const refreshing = useTransition(["widget.refresh", id]);

// Every widget registers the same command under its own instanceId. `meta.label` is what the
// toolbar shows for it. `latest` is per instance: a second refresh of this widget aborts its
// first, and never touches the widget next to it.
useHandle(
    "widget.refresh",
    async (_payload, { signal }) => {
        cancelled.value = false;
        try {
            await sleep(REFRESH_MS, signal);
        } catch (error) {
            // the signal's reason says why the bus stopped this call
            if (isAborted(error) && error.reason === "cancelled") {
                cancelled.value = true;
            }
            throw error;
        }
        refreshes.value++;
    },
    { instanceId: id, meta: { label }, concurrency: "latest" },
);

// Nothing is returned: an aborted refresh rejects, and Vue reports a rejection a listener returns.
function refresh() {
    actions.widget.refresh(undefined, { instanceId: id });
}

const series = computed(() => readings(props.metric, refreshes.value));
const value = computed(() => series.value.at(-1) ?? 0);
const change = computed(() => {
    const previous = series.value.at(-2) ?? value.value;
    return ((value.value - previous) / previous) * 100;
});
const good = computed(
    () => change.value >= 0 === (props.metric.rising === "good"),
);
const peak = computed(() => Math.max(...series.value));
</script>

<template>
    <section
        data-testid="card"
        :aria-label="label"
        :aria-busy="refreshing"
        :class="styles.widget"
    >
        <header :class="styles.widgetHeader">
            <h2 :class="styles.title">{{ label }}</h2>
            <button
                type="button"
                :aria-label="`Remove ${label}`"
                :class="styles.icon"
                @click="actions.dashboard.remove(id)"
            >
                ×
            </button>
        </header>
        <p :class="styles.reading">
            <span :class="styles.value">{{ metric.format(value) }}</span>
            <span :data-good="good ? '' : undefined" :class="styles.change">
                {{ change >= 0 ? "▲" : "▼" }}
                {{ Math.abs(change).toFixed(1) }}%
            </span>
        </p>
        <div aria-hidden="true" :class="styles.chart">
            <!-- a bar is its place in the chart -->
            <span
                v-for="(reading, index) in series"
                :key="index"
                :class="styles.bar"
                :style="{ height: `${(reading / peak) * 100}%` }"
            />
        </div>
        <footer :class="styles.widgetFooter">
            <output
                :aria-label="`${label} status`"
                :data-running="refreshing ? '' : undefined"
                :class="styles.status"
            >
                {{
                    refreshing
                        ? "Refreshing…"
                        : cancelled
                          ? "Cancelled"
                          : `Refreshes: ${refreshes}`
                }}
            </output>
            <!-- only this widget's call: cancel narrowed by instance -->
            <button
                v-if="refreshing"
                type="button"
                :aria-label="`Cancel ${label}`"
                :class="styles.quiet"
                @click="command.cancel('widget.refresh', { instanceId: id })"
            >
                Cancel
            </button>
            <button
                v-else
                type="button"
                :aria-label="`Refresh ${label}`"
                :class="styles.quiet"
                @click="refresh"
            >
                Refresh
            </button>
        </footer>
    </section>
</template>
