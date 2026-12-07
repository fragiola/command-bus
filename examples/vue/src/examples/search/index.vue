<script setup lang="ts">
import { isAborted } from "@fragiola/command-bus-vue";
import { ref } from "vue";
import { findFruits } from "../_kit/fruits";
import { sleep } from "../_kit/sleep";
import { actions, useHandle, useTransition } from "./command";
import { styles } from "./styles";

const term = ref("");
const results = ref<string[]>([]);
const requests = ref(0);
const superseded = ref(0);

// executing from the first keystroke: the time spent debounced counts
const searching = useTransition(["search.run"]);

// Runs 250 ms after the last keystroke, and a new run aborts the one in flight.
useHandle(
    "search.run",
    async (wanted, { signal }) => {
        requests.value += 1;
        // a real handler passes the signal to fetch
        await sleep(600, signal);
        return findFruits(wanted);
    },
    { debounce: 250, concurrency: "latest" },
);

function search(event: Event) {
    const wanted = (event.target as HTMLInputElement).value;
    term.value = wanted;

    actions.search.run(wanted).then(
        (found) => {
            results.value = found;
        },
        (error) => {
            // a superseded call rejects: its results never render
            if (!isAborted(error)) throw error;
            superseded.value += 1;
        },
    );
}
</script>

<template>
    <div :class="styles.root">
        <section data-testid="card" :class="styles.card">
            <label :class="styles.field">
                <span :class="styles.label">Search fruit</span>
                <input
                    type="search"
                    :class="styles.input"
                    :value="term"
                    @input="search"
                />
            </label>
            <ul aria-label="Results" :aria-busy="searching" :class="styles.results">
                <li v-for="fruit in results" :key="fruit">{{ fruit }}</li>
            </ul>
            <div :class="styles.stats">
                <span>
                    Requests:
                    <output aria-label="Requests">{{ requests }}</output>
                </span>
                <span>
                    Superseded:
                    <output aria-label="Superseded">{{ superseded }}</output>
                </span>
            </div>
        </section>
    </div>
</template>
