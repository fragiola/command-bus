<script lang="ts">
    import { actions } from "./command";
    import { FILTERS, type Filter } from "./data";
    import { styles } from "./styles";

    let { filter }: { filter: Filter } = $props();
</script>

<div role="group" aria-label="Show tasks" class={styles.filters}>
    {#each FILTERS as { id, label } (id)}
        <button
            type="button"
            aria-pressed={filter === id}
            class={styles.filter}
            onclick={() => actions.filter.set(id)}
        >
            {label}
        </button>
    {/each}
</div>
