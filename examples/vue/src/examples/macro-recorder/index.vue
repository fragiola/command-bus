<script setup lang="ts">
import { computed, onMounted, onUnmounted, useTemplateRef, watch } from "vue";
import Brushes from "./brushes.vue";
import Canvas from "./canvas.vue";
import { actions, command, useTransition } from "./command";
import { INK_NAMES, type Ink, position } from "./data";
import { styles } from "./styles";
import { useCanvas } from "./use-canvas";
import { type Step, useRecorder } from "./use-recorder";

// Two handles: one draws, the other records what was drawn. They share nothing but the bus.
const { pixels, tool } = useCanvas();
const { history, macro, recording, playing } = useRecorder();
const replaying = useTransition(["macro.replay"]);

/** A step on one line: what was done, and to which pixel or with which ink. */
function detailOf({ payload }: Step): string {
    const { cell, ink } = (payload ?? {}) as { cell?: number; ink?: Ink };
    return [cell !== undefined && position(cell), ink && INK_NAMES[ink]]
        .filter(Boolean)
        .join(" · ");
}

// Nothing is returned: a cancelled replay rejects, and Vue reports a rejection a listener returns.
function replay() {
    actions.macro.replay();
}

// Ctrl or Cmd + Z: the keyboard sends the command the button sends.
function onKeyDown(event: KeyboardEvent) {
    if (!(event.ctrlKey || event.metaKey) || event.key !== "z") return;
    event.preventDefault();
    actions.history.undo();
}
onMounted(() => window.addEventListener("keydown", onKeyDown));
onUnmounted(() => window.removeEventListener("keydown", onKeyDown));

// The list follows the recording as it grows, and the replay as it plays.
const steps = useTemplateRef("steps");
watch(
    () => playing.value ?? macro.value.length - 1,
    (shown) => {
        steps.value?.children[shown]?.scrollIntoView({ block: "nearest" });
    },
    { flush: "post" },
);

const painted = computed(() => pixels.value.filter(Boolean).length);
const status = computed(() =>
    recording.value ? "Recording" : replaying.value ? "Replaying" : "Idle",
);
</script>

<template>
    <div :class="styles.root">
        <section data-testid="card" :class="styles.card">
            <Brushes :tool="tool" />
            <Canvas :pixels="pixels" :tool="tool" />
            <p :class="styles.hint">
                <output aria-label="Painted pixels">{{ painted }}</output>
                painted · click or drag to draw
            </p>
        </section>

        <section data-testid="card" :class="styles.macro">
            <header :class="styles.header">
                <h2 :class="styles.title">Macro</h2>
                <output
                    aria-label="Recorder status"
                    :data-status="status"
                    :class="styles.status"
                >
                    {{ status }}
                </output>
            </header>
            <div :class="styles.row">
                <button
                    v-if="recording"
                    type="button"
                    :class="styles.stop"
                    @click="actions.macro.stop()"
                >
                    Stop
                </button>
                <button
                    v-else
                    type="button"
                    :class="styles.record"
                    :disabled="replaying"
                    @click="actions.macro.record()"
                >
                    Record
                </button>
                <button
                    v-if="replaying"
                    type="button"
                    :class="styles.quiet"
                    @click="command.cancel('macro.replay')"
                >
                    Stop replay
                </button>
                <button
                    v-else
                    type="button"
                    :class="styles.button"
                    :disabled="recording || macro.length === 0"
                    @click="replay"
                >
                    Replay
                </button>
                <button
                    type="button"
                    :class="styles.quiet"
                    :disabled="replaying || history.length === 0"
                    @click="actions.history.undo()"
                >
                    Undo
                </button>
            </div>
            <ol ref="steps" aria-label="Recorded steps" :class="styles.steps">
                <!-- keyed by its place: a recording only grows or loses its last step -->
                <li
                    v-for="(step, index) in macro"
                    :key="index"
                    :aria-current="playing === index ? 'step' : undefined"
                    :class="styles.step"
                >
                    <span :class="styles.stepNumber">{{ index + 1 }}</span>
                    <span :class="styles.stepName">{{ step.command }}</span>
                    <span :class="styles.stepDetail">{{ detailOf(step) }}</span>
                </li>
            </ol>
            <p v-if="macro.length === 0" :class="styles.hint">
                Press Record, draw, press Stop: Replay draws it again.
            </p>
        </section>
    </div>
</template>
