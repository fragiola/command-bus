<script setup lang="ts">
import { ref } from "vue";
import { colorOf } from "../_kit/color";
import { sleep } from "../_kit/sleep";
import { actions, useHandle, useTransition } from "./command";
import { styles } from "./styles";

const hue = ref(210);
const saved = ref("nothing yet");
const saves = ref(0);
const saving = useTransition(["color.commit"]);

// Instant: a map lookup and this call, in the same task as the input event.
useHandle(
    "color.preview",
    (next) => {
        hue.value = next;
    },
    { sync: true },
);

// Expensive: once, 300 ms after the drag pauses; a newer save aborts an older one.
useHandle(
    "color.commit",
    async (next, { signal }) => {
        await sleep(200, signal);
        saves.value += 1;
        saved.value = colorOf(next);
        return colorOf(next);
    },
    { debounce: 300, concurrency: "latest" },
);

function change(event: Event) {
    const next = Number((event.target as HTMLInputElement).value);
    actions.color.preview(next);
    // fire and forget: a call the bus supersedes stays silent
    actions.color.commit(next);
}
</script>

<template>
    <div :class="styles.root">
        <section data-testid="card" :class="styles.card">
            <label :class="styles.field">
                <span :class="styles.label">Hue</span>
                <input
                    type="range"
                    min="0"
                    max="360"
                    :class="styles.slider"
                    :value="hue"
                    @input="change"
                />
            </label>
            <div
                data-testid="swatch"
                :class="styles.swatch"
                :style="{ backgroundColor: colorOf(hue) }"
            />
            <dl :class="styles.facts">
                <dt :class="styles.label">Preview</dt>
                <dd>
                    <output aria-label="Preview" :class="styles.value">{{
                        colorOf(hue)
                    }}</output>
                </dd>
                <dt :class="styles.label">Saved</dt>
                <dd>
                    <output aria-label="Saved" :class="styles.value">{{
                        saved
                    }}</output>
                </dd>
                <dt :class="styles.label">Saves</dt>
                <dd>
                    <output aria-label="Saves" :class="styles.value">{{
                        saves
                    }}</output>
                </dd>
                <dt :class="styles.label">Status</dt>
                <dd>
                    <output aria-label="Status">{{
                        saving ? "Saving…" : "Idle"
                    }}</output>
                </dd>
            </dl>
        </section>
    </div>
</template>
