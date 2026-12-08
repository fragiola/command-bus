<script setup lang="ts">
import { ref, shallowRef, useTemplateRef } from "vue";
import { sleep } from "../_kit/sleep";
import { useHandle, useTransition } from "./command";
import { NOTES } from "./data";
import StickyNote from "./sticky-note.vue";
import { styles } from "./styles";

const notes = shallowRef(NOTES);
const top = ref<string>();
const moves = ref(0);
const saves = ref(0);
const board = useTemplateRef("board");

// true from the first move of a drag until its save settles: waiting counts as executing
const saving = useTransition(["board.save"]);

// A sync action: a map lookup and this call, in the caller's stack. No promise, no policy, no
// transition: the note is where the pointer is before the frame is painted.
useHandle(
    "note.move",
    ({ id, x, y }) => {
        notes.value = notes.value.map((note) =>
            note.id === id ? { ...note, x, y } : note,
        );
        top.value = id;
        moves.value++;
    },
    { sync: true },
);

// The request. `debounce` waits for the dragging to pause; `queue-latest` keeps one save running
// and at most one waiting, the newest, when the dragging goes on during a save.
useHandle(
    "board.save",
    async (_payload, { signal }) => {
        saves.value++;
        // a real handler would send `notes.value` here: it reads the notes as they are now
        await sleep(600, signal);
    },
    { debounce: 500, concurrency: "queue-latest" },
);
</script>

<template>
    <div :class="styles.root">
        <header data-testid="card" :class="styles.bar">
            <h1 :class="styles.title">Sticky notes</h1>
            <output
                aria-label="Board status"
                :data-running="saving ? '' : undefined"
                :class="styles.status"
            >
                {{ saving ? "Saving…" : saves > 0 ? "Saved" : "No changes" }}
            </output>
            <p :class="styles.counters">
                Moves
                <output aria-label="Moves" :class="styles.counter">
                    {{ moves }}
                </output>
                Saves
                <output aria-label="Saves" :class="styles.counter">
                    {{ saves }}
                </output>
            </p>
        </header>
        <section
            ref="board"
            data-testid="card"
            aria-label="Board"
            :class="styles.board"
        >
            <StickyNote
                v-for="note in notes"
                :key="note.id"
                :note="note"
                :top="note.id === top"
                :board="board"
            />
            <p :class="styles.hint">
                Drag a note, or focus one and press the arrow keys.
            </p>
        </section>
    </div>
</template>
