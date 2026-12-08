<script setup lang="ts">
import { computed, ref } from "vue";
import Activity from "./activity.vue";
import Column from "./column.vue";
import { actions, useTransition } from "./command";
import { COLUMNS, FILTERS } from "./data";
import { buildMenu } from "./menu";
import Palette from "./palette.vue";
import { styles } from "./styles";
import { nextMessage, receive } from "./teammate";
import { useBoard } from "./use-board";
import { useShortcuts } from "./use-shortcuts";

// The handlers and the state live in the board's handle; from here on, the app only reads and
// dispatches.
const { tasks, filter, selected } = useBoard();
const paletteOpen = ref(false);

// One menu for the palette and the shortcuts (ways in 2 and 3).
const menu = computed(() => buildMenu(selected.value, filter.value));
useShortcuts(menu, {
    paused: paletteOpen,
    onPalette: () => {
        paletteOpen.value = !paletteOpen.value;
    },
});

const shown = computed(() =>
    tasks.value.filter(
        (task) => filter.value === "all" || task.owner === filter.value,
    ),
);

// Way in 4: a message that arrives with a name, dispatched by name.
let turn = 0;
function teammate() {
    receive(nextMessage(tasks.value, turn++));
}

// The new task's form.
const title = ref("");
const adding = useTransition(["task.add"]);

function add() {
    if (!title.value.trim()) return;
    actions.task.add({ title: title.value.trim(), owner: "you" });
    title.value = "";
}
</script>

<template>
    <div :class="styles.root">
        <header :class="styles.header">
            <h1 :class="styles.heading">Sprint board</h1>
            <div role="group" aria-label="Show tasks" :class="styles.filters">
                <button
                    v-for="{ id, label } in FILTERS"
                    :key="id"
                    type="button"
                    :aria-pressed="filter === id"
                    :class="styles.filter"
                    @click="actions.filter.set(id)"
                >
                    {{ label }}
                </button>
            </div>
            <button
                type="button"
                :class="styles.quiet"
                @click="paletteOpen = true"
            >
                Commands <kbd :class="styles.key">Ctrl K</kbd>
            </button>
            <button type="button" :class="styles.teammate" @click="teammate">
                Teammate
            </button>
        </header>

        <div :class="styles.body">
            <div :class="styles.board">
                <form :class="styles.newTask" @submit.prevent="add">
                    <input
                        v-model="title"
                        aria-label="New task"
                        placeholder="Add a task…"
                        autocomplete="off"
                        :class="styles.input"
                    />
                    <button
                        type="submit"
                        :aria-busy="adding"
                        :class="styles.button"
                    >
                        Add task
                    </button>
                </form>
                <div :class="styles.columns">
                    <Column
                        v-for="column in COLUMNS"
                        :id="column.id"
                        :key="column.id"
                        :title="column.title"
                        :tasks="shown.filter((task) => task.column === column.id)"
                        :selected="selected"
                    />
                </div>
            </div>
            <Activity />
        </div>

        <ul aria-label="Shortcuts" :class="styles.shortcuts">
            <template v-for="{ id, hint, shortcut } in menu" :key="id">
                <li v-if="shortcut" :class="styles.shortcut">
                    <kbd :class="styles.key">{{ shortcut.hint }}</kbd>
                    {{ hint }}
                </li>
            </template>
        </ul>

        <Palette v-if="paletteOpen" :menu="menu" @close="paletteOpen = false" />
    </div>
</template>
