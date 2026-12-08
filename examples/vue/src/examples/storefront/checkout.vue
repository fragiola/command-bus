<script setup lang="ts">
import { computed, ref } from "vue";
import { aborted } from "./aborted";
import { actions, useTransition } from "./command";
import Coupon from "./coupon.vue";
import { money, type Product } from "./data";
import Shipping from "./shipping.vue";
import { styles } from "./styles";

const props = defineProps<{
    products: Product[];
    discount?: number;
    shipping?: number;
    orders: number;
    couponChecks: number;
}>();

const ignored = ref(0);
const placing = useTransition(["order.place"]);

const lines = computed(() => props.products.filter(({ inCart }) => inCart > 0));
const total = computed(() => {
    const subtotal = lines.value.reduce(
        (sum, { price, inCart }) => sum + price * inCart,
        0,
    );
    const saved = (subtotal * (props.discount ?? 0)) / 100;
    return subtotal - saved + (props.shipping ?? 0);
});

function place() {
    actions.order.place().catch(
        aborted(() => {
            ignored.value++;
        }),
    );
}
</script>

<template>
    <section data-testid="card" :class="styles.checkout">
        <h2 :class="styles.title">Cart</h2>
        <ul aria-label="Cart" :class="styles.cart">
            <li
                v-for="{ id, name, price, inCart } in lines"
                :key="id"
                :class="styles.line"
            >
                <span :class="styles.name">{{ name }} × {{ inCart }}</span>
                <span :class="styles.price">{{ money(price * inCart) }}</span>
            </li>
        </ul>
        <p v-if="lines.length === 0" :class="styles.hint">
            Your cart is empty.
        </p>

        <Coupon :discount="discount" :checks="couponChecks" />
        <Shipping :shipping="shipping" />

        <p :class="styles.total">
            Total
            <output aria-label="Total">{{ money(total) }}</output>
        </p>
        <!-- Not disabled while it runs, on purpose: the bus is what refuses the second call. -->
        <button
            type="button"
            :aria-busy="placing"
            :class="styles.button"
            :disabled="lines.length === 0"
            @click="place"
        >
            {{ placing ? "Placing order…" : "Place order" }}
        </button>
        <p :class="styles.counters">
            Orders placed
            <output aria-label="Orders placed" :class="styles.counter">
                {{ orders }}
            </output>
            Clicks ignored
            <output aria-label="Clicks ignored" :class="styles.counter">
                {{ ignored }}
            </output>
        </p>
    </section>
</template>
