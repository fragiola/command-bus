<script setup lang="ts">
import { ref } from "vue";
import { aborted } from "./aborted";
import { actions, command, useTransition } from "./command";
import { money } from "./data";
import { styles } from "./styles";

defineProps<{ shipping?: number }>();

const stopped = ref<string>();
const estimating = useTransition(["shipping.estimate"]);

function estimate() {
    stopped.value = undefined;
    // the reason tells a timeout from a cancel
    actions.shipping.estimate().catch(
        aborted((reason) => {
            stopped.value = reason === "timeout" ? "Timed out" : "Cancelled";
        }),
    );
}
</script>

<template>
    <p :class="styles.line">
        Shipping
        <output
            aria-label="Shipping status"
            :data-stopped="stopped ? '' : undefined"
            :class="styles.note"
        >
            {{
                estimating
                    ? "Asking the carrier…"
                    : (stopped ??
                      (shipping === undefined
                          ? "Not estimated"
                          : money(shipping)))
            }}
        </output>
        <button
            v-if="estimating"
            type="button"
            :class="styles.quiet"
            @click="command.cancel('shipping.estimate')"
        >
            Cancel
        </button>
        <button v-else type="button" :class="styles.quiet" @click="estimate">
            {{ stopped ? "Try again" : "Estimate" }}
        </button>
    </p>
</template>
