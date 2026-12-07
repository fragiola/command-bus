<script setup lang="ts">
import { type Concurrency, isAborted } from "@fragiola/command-bus-vue";
import { ref } from "vue";
import { sleep } from "../_kit/sleep";
import { actions, useHandle, useTransition } from "./command";
import { styles } from "./styles";

const props = defineProps<{ policy: Concurrency; hint: string }>();

const log = ref<string[]>([]);
let calls = 0;
const write = (line: string) => log.value.push(line);

// the default transition key of a scoped command: [command, instanceId]
const running = useTransition(["request.run", props.policy]);

useHandle(
    "request.run",
    async (call, { signal }) => {
        write(`#${call} started`);
        // the signal aborts when the bus stops this call
        await sleep(700, signal);
        return `run #${call}`;
    },
    { instanceId: props.policy, concurrency: props.policy },
);

function run() {
    const call = ++calls;

    actions.request.run(call, { instanceId: props.policy }).then(
        (result) => write(`#${call} done: ${result}`),
        (error) => {
            // a call the bus stopped rejects with its reason
            if (!isAborted(error)) throw error;
            write(`#${call} ${error.reason}`);
        },
    );
}
</script>

<template>
    <div
        data-testid="card"
        role="group"
        :aria-label="policy"
        :class="styles.card"
    >
        <h2 :class="styles.title">{{ policy }}</h2>
        <p :class="styles.hint">{{ hint }}</p>
        <div :class="styles.row">
            <button
                type="button"
                :aria-label="`Run ${policy}`"
                :class="styles.button"
                @click="run"
            >
                Run
            </button>
            <output
                :aria-label="`${policy} status`"
                :data-running="running ? '' : undefined"
                :class="styles.status"
            >
                {{ running ? "Running" : "Idle" }}
            </output>
        </div>
        <div role="log" :aria-label="`${policy} log`">
            <ol :class="styles.log">
                <li v-for="line in log" :key="line">{{ line }}</li>
            </ol>
        </div>
    </div>
</template>
