<script lang="ts">
    import { actions, useTransition } from "./command";
    import { money, type Product } from "./data";
    import { styles } from "./styles";

    let { product }: { product: Product } = $props();

    // tracked per product, so each row has its own "adding"
    const adding = useTransition(() => ["cart.add", product.id]);
</script>

<li aria-busy={adding.current} class={styles.product}>
    <span class={styles.name}>{product.name}</span>
    <span class={styles.stock}>
        {product.stock > 0 ? `${product.stock} left` : "Sold out"}
    </span>
    <span class={styles.price}>{money(product.price)}</span>
    <button
        type="button"
        aria-label={`Add ${product.name} to cart`}
        aria-busy={adding.current}
        class={styles.quiet}
        disabled={product.stock === 0}
        onclick={() =>
            actions.cart.add(product.id, {
                transition: ["cart.add", product.id],
            })}
    >
        Add to cart
    </button>
</li>
