<script setup lang="ts">
import { ref } from "vue";
import { sleep } from "../_kit/sleep";
import { useHandle } from "./command";
import Controls from "./controls.vue";
import { styles } from "./styles";

const count = ref(0);

// The handlers own the state. Each registers once and reads the count as it is when it runs.
useHandle("counter.increment", () => {
    count.value = count.value + 1;
});
useHandle("counter.decrement", () => {
    count.value = count.value - 1;
});

// A slow command: a second Reset while one runs is dropped, not queued.
useHandle(
    "counter.reset",
    async (_payload, { signal }) => {
        await sleep(600, signal);
        count.value = 0;
    },
    { concurrency: "drop" },
);
</script>

<template>
    <div :class="styles.root">
        <section data-testid="card" :class="styles.card">
            <h2 :class="styles.title">Counter</h2>
            <output aria-label="Count" :class="styles.count">{{ count }}</output>
            <Controls />
        </section>
    </div>
</template>
