<script lang="ts">
    import { actions, useInstances } from "./command";
    import Panel from "./panel.svelte";
    import { styles } from "./styles";

    let message = $state("");
    let rightMounted = $state(true);

    // The panels mounted right now: the toolbar never keeps its own list.
    const panels = useInstances("content");
</script>

<div class={styles.root}>
    <div data-testid="card" class={styles.card}>
        <label class={styles.field}>
            <span class={styles.label}>Message</span>
            <input type="text" class={styles.input} bind:value={message} />
        </label>
        <label class={styles.check}>
            <input type="checkbox" bind:checked={rightMounted} />
            Right panel
        </label>
        <div class={styles.row}>
            {#each panels.current as panel (panel.id)}
                <button
                    type="button"
                    class={styles.button}
                    onclick={() =>
                        actions.content.show(message, { instanceId: panel.id })}
                >
                    Show in {panel.label}
                </button>
            {/each}
        </div>
    </div>
    <Panel id="left" label="Left panel" />
    {#if rightMounted}
        <Panel id="right" label="Right panel" />
    {/if}
</div>
