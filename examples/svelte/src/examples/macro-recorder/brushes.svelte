<script lang="ts">
    import { actions } from "./command";
    import { INK_NAMES, INKS, type Ink, type Tool } from "./data";
    import { styles } from "./styles";

    let { tool }: { tool: Tool } = $props();

    // Fill uses the ink of the brush; the eraser has none
    const ink: Ink = $derived(tool === "eraser" ? "ink" : tool);
</script>

<div class={styles.toolbar}>
    <div role="radiogroup" aria-label="Brush" class={styles.brushes}>
        {#each INKS as name (name)}
            <button
                type="button"
                role="radio"
                aria-checked={tool === name}
                aria-label={INK_NAMES[name]}
                class={styles.swatch(name)}
                onclick={() => actions.brush.pick(name)}
            ></button>
        {/each}
        <button
            type="button"
            role="radio"
            aria-checked={tool === "eraser"}
            class={styles.eraser}
            onclick={() => actions.brush.pick("eraser")}
        >
            Eraser
        </button>
    </div>
    <button
        type="button"
        class={styles.quiet}
        onclick={() => actions.canvas.fill({ ink })}
    >
        Fill
    </button>
    <button
        type="button"
        class={styles.quiet}
        onclick={() => actions.canvas.clear()}
    >
        Clear
    </button>
</div>
