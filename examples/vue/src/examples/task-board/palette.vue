<script setup lang="ts">
import {
    computed,
    onBeforeUnmount,
    onMounted,
    ref,
    useTemplateRef,
    watch,
} from "vue";
import type { MenuItem } from "./menu";
import { styles } from "./styles";

// The command palette: a filter and the menu. It owns no command: choosing an entry runs it, and
// the entry dispatches.

const props = defineProps<{ menu: MenuItem[] }>();
const emit = defineEmits<{ close: [] }>();

const query = ref("");
const active = ref(0);
const input = useTemplateRef("input");

const matches = computed(() => {
    const wanted = query.value.trim().toLowerCase();
    return props.menu.filter(({ label, detail = "" }) =>
        `${label} ${detail}`.toLowerCase().includes(wanted),
    );
});

const activeId = computed(() => {
    const item = matches.value[active.value];
    return item && `palette-${item.id}`;
});

// a new filter starts from its first match
watch(query, () => {
    active.value = 0;
});

// Focus goes to the filter, and back to where it was when the palette closes.
let previous: Element | null = null;
onMounted(() => {
    previous = document.activeElement;
    input.value?.focus();
});
onBeforeUnmount(() => {
    if (previous instanceof HTMLElement) previous.focus();
});

function run(item: MenuItem | undefined) {
    if (!item || item.disabled) return;
    emit("close");
    item.run();
}

function onKeyDown(event: KeyboardEvent) {
    const last = matches.value.length - 1;
    if (event.key === "ArrowDown") {
        active.value = active.value >= last ? 0 : active.value + 1;
    } else if (event.key === "ArrowUp") {
        active.value = active.value <= 0 ? last : active.value - 1;
    } else if (event.key === "Enter") run(matches.value[active.value]);
    else if (event.key === "Escape") emit("close");
    // Tab stays here: the palette is modal while it is open
    else if (event.key !== "Tab") return;
    event.preventDefault();
}
</script>

<template>
    <div :class="styles.scrim" @pointerdown.self="emit('close')">
        <div
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
            :class="styles.palette"
        >
            <input
                ref="input"
                v-model="query"
                role="combobox"
                aria-label="Search commands"
                aria-expanded="true"
                aria-controls="palette-commands"
                :aria-activedescendant="activeId"
                autocomplete="off"
                placeholder="Type a command…"
                :class="styles.paletteInput"
                @keydown="onKeyDown"
            />
            <div
                id="palette-commands"
                role="listbox"
                aria-label="Commands"
                :class="styles.paletteList"
            >
                <!-- the keyboard stays in the filter, which runs the active option -->
                <div
                    v-for="(item, index) in matches"
                    :id="`palette-${item.id}`"
                    :key="item.id"
                    role="option"
                    tabindex="-1"
                    :aria-selected="index === active"
                    :aria-disabled="item.disabled"
                    :class="styles.paletteItem"
                    @pointermove="active = index"
                    @click="run(item)"
                >
                    <span :class="styles.paletteLabel">{{ item.label }}</span>
                    <span :class="styles.paletteDetail">{{ item.detail }}</span>
                    <kbd v-if="item.shortcut" :class="styles.key">
                        {{ item.shortcut.hint }}
                    </kbd>
                </div>
                <p v-if="matches.length === 0" :class="styles.hint">
                    No command matches.
                </p>
            </div>
        </div>
    </div>
</template>
