<!--
    The toolbar receives no props and keeps no list. `useInstances("widget")` is the widgets that
    have a handler registered right now: mount one and it appears here, unmount it and it is gone.
-->
<script lang="ts">
    import { actions, command, useInstances } from "./command";
    import { METRICS } from "./data";
    import { styles } from "./styles";

    const widgets = useInstances("widget");
    const missing = $derived(
        METRICS.filter(
            (metric) =>
                !widgets.current.some((widget) => widget.id === metric.id),
        ),
    );

    function refreshAll() {
        // one call per widget: each has its own lane and its own spinner
        for (const { id } of widgets.current) {
            actions.widget.refresh(undefined, { instanceId: id });
        }
    }
</script>

<div
    data-testid="card"
    role="toolbar"
    aria-label="Dashboard"
    class={styles.toolbar}
>
    <div class={styles.row}>
        <h1 class={styles.heading}>Dashboard</h1>
        <p class={styles.count}>
            <output aria-label="Mounted widgets">
                {widgets.current.length}
            </output>
            widgets
        </p>
        <button type="button" class={styles.button} onclick={refreshAll}>
            Refresh all
        </button>
        <!-- without an instanceId, cancel reaches every instance of the command -->
        <button
            type="button"
            class={styles.quiet}
            onclick={() => command.cancel("widget.refresh")}
        >
            Cancel all
        </button>
    </div>
    <div class={styles.row}>
        <span class={styles.label}>Refresh</span>
        {#each widgets.current as { id, label } (id)}
            <button
                type="button"
                aria-label={`Refresh ${label}`}
                class={styles.chip}
                onclick={() =>
                    actions.widget.refresh(undefined, { instanceId: id })}
            >
                {label}
            </button>
        {/each}
        {#if missing.length > 0}
            <span class={styles.labelEnd}>Add</span>
        {/if}
        {#each missing as { id, label } (id)}
            <button
                type="button"
                aria-label={`Add ${label}`}
                class={styles.add}
                onclick={() => actions.dashboard.add(id)}
            >
                + {label}
            </button>
        {/each}
    </div>
</div>
