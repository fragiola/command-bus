<script setup lang="ts">
import Catalog from "./catalog.vue";
import Checkout from "./checkout.vue";
import { styles } from "./styles";
import { useShop } from "./use-shop";

// Five commands, five policies, all declared in the shop's handle. The two panels below only
// read the state and dispatch.
const { products, discount, shipping, orders, searches, couponChecks } =
    useShop();
</script>

<template>
    <div :class="styles.root">
        <Catalog :products="products" :searches="searches" />
        <Checkout
            :products="products"
            :discount="discount"
            :shipping="shipping"
            :orders="orders"
            :coupon-checks="couponChecks"
        />
    </div>
</template>
