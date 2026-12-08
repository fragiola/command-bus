<script lang="ts">
    import { aborted } from "./aborted";
    import { actions, useTransition } from "./command";
    import type { Product } from "./data";
    import ProductRow from "./product-row.svelte";
    import { styles } from "./styles";

    let { products, searches }: { products: Product[]; searches: number } =
        $props();

    let term = $state("");
    let found = $state<string[]>();
    let superseded = $state(0);
    const searching = useTransition(["catalog.search"]);

    const shown = $derived(
        products.filter(({ id }) => !found || found.includes(id)),
    );

    function search(next: string) {
        term = next;
        // Every keystroke calls the command. A call replaced by a newer one rejects with
        // `superseded`: its results never render, and most never became a request at all.
        actions.catalog.search(next).then(
            (ids) => {
                found = ids;
            },
            aborted(() => {
                superseded += 1;
            }),
        );
    }
</script>

<section data-testid="card" class={styles.catalog}>
    <header class={styles.header}>
        <h2 class={styles.title}>Products</h2>
        <p class={styles.counters}>
            Requests sent
            <output aria-label="Requests sent" class={styles.counter}>
                {searches}
            </output>
            Calls superseded
            <output aria-label="Calls superseded" class={styles.counter}>
                {superseded}
            </output>
        </p>
    </header>
    <input
        type="search"
        aria-label="Search products"
        aria-busy={searching.current}
        placeholder="Search products…"
        autocomplete="off"
        class={styles.input}
        value={term}
        oninput={(event) => search(event.currentTarget.value)}
    />
    <ul aria-label="Products" class={styles.products}>
        {#each shown as product (product.id)}
            <ProductRow {product} />
        {/each}
    </ul>
    {#if shown.length === 0}
        <p class={styles.hint}>Nothing matches “{term}”.</p>
    {/if}
</section>
