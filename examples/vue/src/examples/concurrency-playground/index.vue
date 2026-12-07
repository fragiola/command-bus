<script setup lang="ts">
import type { Concurrency } from "@fragiola/command-bus-vue";
import PolicyCard from "./policy-card.vue";
import { styles } from "./styles";

/** What each policy does with a call that arrives while another is running. */
const POLICIES: Record<Concurrency, string> = {
    parallel: "Runs alongside the others.",
    latest: "Aborts what is running, then runs.",
    drop: "Is rejected; the running call goes on.",
    queue: "Waits its turn, one at a time.",
    "queue-latest": "One running, one waiting: the newest.",
    share: "Gets the result of the run in flight.",
};
</script>

<template>
    <div :class="styles.root">
        <PolicyCard
            v-for="(hint, policy) in POLICIES"
            :key="policy"
            :policy="policy"
            :hint="hint"
        />
    </div>
</template>
