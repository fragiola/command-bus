<script setup lang="ts">
import { computed, ref } from "vue";
import { useHandle } from "./command";
import { INITIAL, METRICS } from "./data";
import { styles } from "./styles";
import Toolbar from "./toolbar.vue";
import Widget from "./widget.vue";

const mounted = ref(INITIAL);

useHandle(
    "dashboard.add",
    (id) => {
        mounted.value = [...mounted.value, id];
    },
    { sync: true },
);
useHandle(
    "dashboard.remove",
    (id) => {
        mounted.value = mounted.value.filter((other) => other !== id);
    },
    { sync: true },
);

const shown = computed(() =>
    METRICS.filter(({ id }) => mounted.value.includes(id)),
);
</script>

<template>
    <div :class="styles.root">
        <!-- The toolbar is told nothing about the widgets below: it finds them on the bus. -->
        <Toolbar />
        <div :class="styles.grid">
            <Widget v-for="metric in shown" :key="metric.id" :metric="metric" />
        </div>
    </div>
</template>
