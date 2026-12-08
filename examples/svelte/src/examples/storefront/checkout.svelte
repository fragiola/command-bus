<script lang="ts">
    import { aborted } from "./aborted";
    import { actions, useTransition } from "./command";
    import Coupon from "./coupon.svelte";
    import { money, type Product } from "./data";
    import Shipping from "./shipping.svelte";
    import { styles } from "./styles";

    let {
        products,
        discount,
        shipping,
        orders,
        couponChecks,
    }: {
        products: Product[];
        discount?: number;
        shipping?: number;
        orders: number;
        couponChecks: number;
    } = $props();

    let ignored = $state(0);
    const placing = useTransition(["order.place"]);

    const lines = $derived(products.filter(({ inCart }) => inCart > 0));
    const total = $derived.by(() => {
        const subtotal = lines.reduce(
            (sum, { price, inCart }) => sum + price * inCart,
            0,
        );
        const saved = (subtotal * (discount ?? 0)) / 100;
        return subtotal - saved + (shipping ?? 0);
    });

    function place() {
        actions.order.place().catch(
            aborted(() => {
                ignored += 1;
            }),
        );
    }
</script>

<section data-testid="card" class={styles.checkout}>
    <h2 class={styles.title}>Cart</h2>
    <ul aria-label="Cart" class={styles.cart}>
        {#each lines as { id, name, price, inCart } (id)}
            <li class={styles.line}>
                <span class={styles.name}>{name} × {inCart}</span>
                <span class={styles.price}>{money(price * inCart)}</span>
            </li>
        {/each}
    </ul>
    {#if lines.length === 0}
        <p class={styles.hint}>Your cart is empty.</p>
    {/if}

    <Coupon {discount} checks={couponChecks} />
    <Shipping {shipping} />

    <p class={styles.total}>
        Total
        <output aria-label="Total">{money(total)}</output>
    </p>
    <!-- Not disabled while it runs, on purpose: the bus is what refuses the second call. -->
    <button
        type="button"
        aria-busy={placing.current}
        class={styles.button}
        disabled={lines.length === 0}
        onclick={place}
    >
        {placing.current ? "Placing order…" : "Place order"}
    </button>
    <p class={styles.counters}>
        Orders placed
        <output aria-label="Orders placed" class={styles.counter}>
            {orders}
        </output>
        Clicks ignored
        <output aria-label="Clicks ignored" class={styles.counter}>
            {ignored}
        </output>
    </p>
</section>
