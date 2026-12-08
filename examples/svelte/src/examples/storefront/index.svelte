<script lang="ts">
    import Catalog from "./catalog.svelte";
    import Checkout from "./checkout.svelte";
    import { styles } from "./styles";
    import { useShop } from "./use-shop.svelte.ts";

    // Five commands, five policies, all declared in the shop's handle. The two panels below
    // only read the state and dispatch.
    const shop = useShop();
</script>

<div class={styles.root}>
    <Catalog products={shop.products} searches={shop.searches} />
    <Checkout
        products={shop.products}
        discount={shop.discount}
        shipping={shop.shipping}
        orders={shop.orders}
        couponChecks={shop.couponChecks}
    />
</div>
