<script setup lang="ts">
import { computed } from "vue";
import { actions, command, useInstances } from "./command";
import { METRICS } from "./data";
import { styles } from "./styles";

// The toolbar receives no props and keeps no list. `useInstances("widget")` is the widgets that
// have a handler registered right now: mount one and it appears here, unmount it and it is gone.
const widgets = useInstances("widget");
const missing = computed(() =>
    METRICS.filter(
        (metric) => !widgets.value.some((widget) => widget.id === metric.id),
    ),
);

// Nothing is returned: an aborted refresh rejects, and Vue reports a rejection a listener returns.
function refresh(id: string) {
    actions.widget.refresh(undefined, { instanceId: id });
}

function refreshAll() {
    // one call per widget: each has its own lane and its own spinner
    for (const { id } of widgets.value) refresh(id);
}
</script>

<template>
    <div
        data-testid="card"
        role="toolbar"
        aria-label="Dashboard"
        :class="styles.toolbar"
    >
        <div :class="styles.row">
            <h1 :class="styles.heading">Dashboard</h1>
            <p :class="styles.count">
                <output aria-label="Mounted widgets">{{ widgets.length }}</output>
                widgets
            </p>
            <button type="button" :class="styles.button" @click="refreshAll">
                Refresh all
            </button>
            <!-- without an instanceId, cancel reaches every instance of the command -->
            <button
                type="button"
                :class="styles.quiet"
                @click="command.cancel('widget.refresh')"
            >
                Cancel all
            </button>
        </div>
        <div :class="styles.row">
            <span :class="styles.label">Refresh</span>
            <button
                v-for="{ id, label } in widgets"
                :key="id"
                type="button"
                :aria-label="`Refresh ${label}`"
                :class="styles.chip"
                @click="refresh(id)"
            >
                {{ label }}
            </button>
            <span v-if="missing.length > 0" :class="styles.labelEnd">Add</span>
            <button
                v-for="{ id, label } in missing"
                :key="id"
                type="button"
                :aria-label="`Add ${label}`"
                :class="styles.add"
                @click="actions.dashboard.add(id)"
            >
                + {{ label }}
            </button>
        </div>
    </div>
</template>
