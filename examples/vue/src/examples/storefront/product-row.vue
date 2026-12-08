<script setup lang="ts">
import { actions, useTransition } from "./command";
import { money, type Product } from "./data";
import { styles } from "./styles";

const props = defineProps<{ product: Product }>();

// tracked per product, so each row has its own "adding"
const key = () => ["cart.add", props.product.id];
const adding = useTransition(key);

function add() {
    actions.cart.add(props.product.id, { transition: key() });
}
</script>

<template>
    <li :aria-busy="adding" :class="styles.product">
        <span :class="styles.name">{{ product.name }}</span>
        <span :class="styles.stock">
            {{ product.stock > 0 ? `${product.stock} left` : "Sold out" }}
        </span>
        <span :class="styles.price">{{ money(product.price) }}</span>
        <button
            type="button"
            :aria-label="`Add ${product.name} to cart`"
            :aria-busy="adding"
            :class="styles.quiet"
            :disabled="product.stock === 0"
            @click="add"
        >
            Add to cart
        </button>
    </li>
</template>
