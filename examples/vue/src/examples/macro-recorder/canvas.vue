<script setup lang="ts">
import { useTemplateRef } from "vue";
import { actions } from "./command";
import { INK_NAMES, type Pixels, position, SIZE, type Tool } from "./data";
import { styles } from "./styles";

const props = defineProps<{ pixels: Pixels; tool: Tool }>();

/** The move of each arrow key, in cells. */
const ARROWS: Record<string, number> = {
    ArrowLeft: -1,
    ArrowRight: 1,
    ArrowUp: -SIZE,
    ArrowDown: SIZE,
};

const grid = useTemplateRef("grid");

/** The brush on one pixel: a command, unless the pixel already is what it would become. */
function apply(cell: number) {
    if (props.tool === "eraser") {
        if (props.pixels[cell]) actions.pixel.erase({ cell });
    } else if (props.pixels[cell] !== props.tool) {
        actions.pixel.paint({ cell, ink: props.tool });
    }
}

/** The arrow keys walk the pixels; Enter and Space press the one in focus. */
function onKeyDown(event: KeyboardEvent) {
    const step = ARROWS[event.key];
    const from = Number((event.target as HTMLElement).dataset.cell);
    if (step === undefined || Number.isNaN(from)) return;
    event.preventDefault();
    const to = grid.value?.children[from + step];
    if (to instanceof HTMLElement) to.focus();
}

function onPointerDown(event: PointerEvent, cell: number) {
    // a touch would keep the pointer on this pixel: let the stroke go on
    (event.currentTarget as HTMLElement).releasePointerCapture(event.pointerId);
    apply(cell);
}

function onPointerEnter(event: PointerEvent, cell: number) {
    if (event.buttons === 1) apply(cell);
}
</script>

<template>
    <div
        ref="grid"
        role="group"
        aria-label="Canvas"
        :class="styles.grid"
        @keydown="onKeyDown"
    >
        <!-- a pixel is its place on the canvas; one tab stop: the arrow keys do the rest -->
        <button
            v-for="(ink, cell) in pixels"
            :key="cell"
            type="button"
            :data-cell="cell"
            :tabindex="cell === 0 ? 0 : -1"
            :aria-label="`Pixel ${position(cell)}: ${ink ? INK_NAMES[ink] : 'empty'}`"
            :class="styles.pixel(ink)"
            @pointerdown="onPointerDown($event, cell)"
            @pointerenter="onPointerEnter($event, cell)"
            @click="apply(cell)"
        />
    </div>
</template>
