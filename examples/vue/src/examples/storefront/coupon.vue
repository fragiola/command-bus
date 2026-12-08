<script setup lang="ts">
import { ref } from "vue";
import { actions, useTransition } from "./command";
import { styles } from "./styles";

defineProps<{ discount?: number; checks: number }>();

const code = ref("WELCOME10");
const clicks = ref(0);
const checking = useTransition(["coupon.check"]);

function apply() {
    clicks.value++;
    actions.coupon.check(code.value);
}
</script>

<template>
    <div :class="styles.block">
        <div :class="styles.row">
            <input
                v-model="code"
                aria-label="Coupon code"
                autocomplete="off"
                :class="styles.input"
            />
            <button
                type="button"
                :aria-busy="checking"
                :class="styles.quiet"
                @click="apply"
            >
                Apply coupon
            </button>
        </div>
        <p :class="styles.line">
            <output aria-label="Coupon status" :class="styles.note">
                {{
                    checking
                        ? "Checking…"
                        : discount === undefined
                          ? "No coupon applied"
                          : discount > 0
                            ? `${discount}% off`
                            : "Not a valid code"
                }}
            </output>
            <span :class="styles.counters">
                Clicks
                <output aria-label="Coupon clicks" :class="styles.counter">
                    {{ clicks }}
                </output>
                Requests
                <output aria-label="Coupon requests" :class="styles.counter">
                    {{ checks }}
                </output>
            </span>
        </p>
    </div>
</template>
