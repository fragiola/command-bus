<script setup lang="ts">
import { actions } from "./command";
import { INK_NAMES, INKS, type Tool } from "./data";
import { styles } from "./styles";

const props = defineProps<{ tool: Tool }>();

/** Fill uses the brush's ink; the eraser has none, so it fills with the first. */
function fill() {
    actions.canvas.fill({ ink: props.tool === "eraser" ? "ink" : props.tool });
}
</script>

<template>
    <div :class="styles.toolbar">
        <div role="radiogroup" aria-label="Brush" :class="styles.brushes">
            <button
                v-for="name in INKS"
                :key="name"
                type="button"
                role="radio"
                :aria-checked="tool === name"
                :aria-label="INK_NAMES[name]"
                :class="styles.swatch(name)"
                @click="actions.brush.pick(name)"
            />
            <button
                type="button"
                role="radio"
                :aria-checked="tool === 'eraser'"
                :class="styles.eraser"
                @click="actions.brush.pick('eraser')"
            >
                Eraser
            </button>
        </div>
        <button type="button" :class="styles.quiet" @click="fill">Fill</button>
        <button
            type="button"
            :class="styles.quiet"
            @click="actions.canvas.clear()"
        >
            Clear
        </button>
    </div>
</template>
