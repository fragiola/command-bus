<script lang="ts">
    import Brushes from "./brushes.svelte";
    import Canvas from "./canvas.svelte";
    import { actions, command, useTransition } from "./command";
    import { INK_NAMES, type Ink, position } from "./data";
    import { styles } from "./styles";
    import { useCanvas } from "./use-canvas.svelte.ts";
    import { type Step, useRecorder } from "./use-recorder.svelte.ts";

    // Two handles: one draws, the other records what was drawn. They share nothing but the bus.
    const canvas = useCanvas();
    const recorder = useRecorder();
    const replaying = useTransition(["macro.replay"]);

    const painted = $derived(canvas.pixels.filter(Boolean).length);
    const status = $derived(
        recorder.recording
            ? "Recording"
            : replaying.current
              ? "Replaying"
              : "Idle",
    );

    /** Ctrl or Cmd + Z: the keyboard sends the command the button sends. */
    function onKeyDown(event: KeyboardEvent) {
        if (!(event.ctrlKey || event.metaKey) || event.key !== "z") return;
        event.preventDefault();
        actions.history.undo();
    }

    /** The list follows the recording as it grows, and the replay as it plays. */
    function follow(steps: HTMLOListElement) {
        const shown = recorder.playing ?? recorder.macro.length - 1;
        steps.children[shown]?.scrollIntoView({ block: "nearest" });
    }

    /** A step on one line: what was done, and to which pixel or with which ink. */
    function detailOf({ payload }: Step): string {
        const { cell, ink } = (payload ?? {}) as { cell?: number; ink?: Ink };
        return [cell !== undefined && position(cell), ink && INK_NAMES[ink]]
            .filter(Boolean)
            .join(" · ");
    }
</script>

<svelte:window onkeydown={onKeyDown} />

<div class={styles.root}>
    <section data-testid="card" class={styles.card}>
        <Brushes tool={canvas.tool} />
        <Canvas pixels={canvas.pixels} tool={canvas.tool} />
        <p class={styles.hint}>
            <output aria-label="Painted pixels">{painted}</output>
            painted · click or drag to draw
        </p>
    </section>

    <section data-testid="card" class={styles.macro}>
        <header class={styles.header}>
            <h2 class={styles.title}>Macro</h2>
            <output
                aria-label="Recorder status"
                data-status={status}
                class={styles.status}
            >
                {status}
            </output>
        </header>
        <div class={styles.row}>
            {#if recorder.recording}
                <button
                    type="button"
                    class={styles.stop}
                    onclick={() => actions.macro.stop()}
                >
                    Stop
                </button>
            {:else}
                <button
                    type="button"
                    class={styles.record}
                    disabled={replaying.current}
                    onclick={() => actions.macro.record()}
                >
                    Record
                </button>
            {/if}
            {#if replaying.current}
                <button
                    type="button"
                    class={styles.quiet}
                    onclick={() => command.cancel("macro.replay")}
                >
                    Stop replay
                </button>
            {:else}
                <button
                    type="button"
                    class={styles.button}
                    disabled={recorder.recording || recorder.macro.length === 0}
                    onclick={() => actions.macro.replay()}
                >
                    Replay
                </button>
            {/if}
            <button
                type="button"
                class={styles.quiet}
                disabled={replaying.current || recorder.history.length === 0}
                onclick={() => actions.history.undo()}
            >
                Undo
            </button>
        </div>
        <ol {@attach follow} aria-label="Recorded steps" class={styles.steps}>
            <!-- keyed by its place: a recording only grows or loses its last step -->
            {#each recorder.macro as step, index (index)}
                <li
                    aria-current={recorder.playing === index
                        ? "step"
                        : undefined}
                    class={styles.step}
                >
                    <span class={styles.stepNumber}>{index + 1}</span>
                    <span class={styles.stepName}>{step.command}</span>
                    <span class={styles.stepDetail}>{detailOf(step)}</span>
                </li>
            {/each}
        </ol>
        {#if recorder.macro.length === 0}
            <p class={styles.hint}>
                Press Record, draw, press Stop: Replay draws it again.
            </p>
        {/if}
    </section>
</div>
