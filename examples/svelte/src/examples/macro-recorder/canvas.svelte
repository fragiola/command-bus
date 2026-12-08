<script lang="ts">
    import { actions } from "./command";
    import { INK_NAMES, type Pixels, position, SIZE, type Tool } from "./data";
    import { styles } from "./styles";

    let { pixels, tool }: { pixels: Pixels; tool: Tool } = $props();

    /** The move of each arrow key, in cells. */
    const ARROWS: Record<string, number> = {
        ArrowLeft: -1,
        ArrowRight: 1,
        ArrowUp: -SIZE,
        ArrowDown: SIZE,
    };

    /** The brush on one pixel: a command, unless the pixel already is what it would become. */
    function apply(cell: number) {
        if (tool === "eraser") {
            if (pixels[cell]) actions.pixel.erase({ cell });
        } else if (pixels[cell] !== tool) {
            actions.pixel.paint({ cell, ink: tool });
        }
    }

    /** The arrow keys walk the pixels; Enter and Space press the one in focus. */
    function onKeyDown(event: KeyboardEvent & { currentTarget: HTMLElement }) {
        const step = ARROWS[event.key];
        const from = Number((event.target as HTMLElement).dataset.cell);
        if (step === undefined || Number.isNaN(from)) return;
        event.preventDefault();
        const to = event.currentTarget.children[from + step];
        if (to instanceof HTMLElement) to.focus();
    }
</script>

<!-- svelte-ignore a11y_no_noninteractive_element_interactions (the group only moves the focus between its buttons) -->
<div
    role="group"
    aria-label="Canvas"
    class={styles.grid}
    onkeydown={onKeyDown}
>
    {#each pixels as ink, cell (cell)}
        <!-- one tab stop for the canvas: the arrow keys do the rest -->
        <button
            type="button"
            data-cell={cell}
            tabindex={cell === 0 ? 0 : -1}
            aria-label={`Pixel ${position(cell)}: ${ink ? INK_NAMES[ink] : "empty"}`}
            class={styles.pixel(ink)}
            onpointerdown={(event) => {
                // a touch would keep the pointer on this pixel: let the stroke go on
                event.currentTarget.releasePointerCapture(event.pointerId);
                apply(cell);
            }}
            onpointerenter={(event) => {
                if (event.buttons === 1) apply(cell);
            }}
            onclick={() => apply(cell)}
        ></button>
    {/each}
</div>
