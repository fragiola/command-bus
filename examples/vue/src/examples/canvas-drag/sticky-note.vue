<script setup lang="ts">
import { actions } from "./command";
import { NOTE, type Note, STEP } from "./data";
import { styles } from "./styles";

// `board` is the element the note lives in: its size is how far the note may go.
const props = defineProps<{
    note: Note;
    top: boolean;
    board: HTMLElement | null;
}>();

/** The move of each arrow key, in steps. */
const ARROWS: Record<string, [x: number, y: number]> = {
    ArrowLeft: [-1, 0],
    ArrowRight: [1, 0],
    ArrowUp: [0, -1],
    ArrowDown: [0, 1],
};

// where the pointer holds the note, while it is dragged
let grip: { x: number; y: number } | undefined;

/** Both commands of a move: the position now, the save whenever the bus decides. */
function moveTo(x: number, y: number) {
    const width = props.board?.clientWidth ?? 0;
    const height = props.board?.clientHeight ?? 0;
    actions.note.move({
        id: props.note.id,
        x: Math.max(0, Math.min(x, width - NOTE.width)),
        y: Math.max(0, Math.min(y, height - NOTE.height)),
    });
    // called on every move, it runs once: see the handler's options
    actions.board.save();
}

function onPointerDown(event: PointerEvent) {
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    grip = {
        x: event.clientX - props.note.x,
        y: event.clientY - props.note.y,
    };
}

function onPointerMove(event: PointerEvent) {
    if (!grip) return;
    moveTo(event.clientX - grip.x, event.clientY - grip.y);
}

function release() {
    grip = undefined;
}

function onKeyDown(event: KeyboardEvent) {
    const arrow = ARROWS[event.key];
    if (!arrow) return;
    event.preventDefault();
    moveTo(props.note.x + arrow[0] * STEP, props.note.y + arrow[1] * STEP);
}
</script>

<template>
    <button
        type="button"
        :aria-label="note.text"
        :data-top="top ? '' : undefined"
        :class="styles.note[note.tone]"
        :style="{
            width: `${NOTE.width}px`,
            height: `${NOTE.height}px`,
            transform: `translate(${note.x}px, ${note.y}px)`,
        }"
        @pointerdown="onPointerDown"
        @pointermove="onPointerMove"
        @pointerup="release"
        @pointercancel="release"
        @keydown="onKeyDown"
    >
        <span :class="styles.text">{{ note.text }}</span>
        <span :class="styles.place">
            {{ Math.round(note.x) }}, {{ Math.round(note.y) }}
        </span>
    </button>
</template>
