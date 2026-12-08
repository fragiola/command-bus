<script setup lang="ts">
import { actions, useTransition } from "./command";
import type { ColumnId, Task } from "./data";
import { styles } from "./styles";
import TaskCard from "./task-card.vue";

defineProps<{
    id: ColumnId;
    title: string;
    tasks: Task[];
    selected: Task | undefined;
}>();

const clearing = useTransition(["board.clear"]);

// Nothing is returned: a dropped call rejects, and Vue reports a rejection a listener returns.
function clear() {
    actions.board.clear();
}
</script>

<template>
    <section data-testid="card" :class="styles.column">
        <header :class="styles.panelHeader">
            <h2 :class="styles.title">{{ title }}</h2>
            <span :class="styles.count">{{ tasks.length }}</span>
            <button
                v-if="id === 'done'"
                type="button"
                aria-label="Clear done tasks"
                :aria-busy="clearing"
                :class="styles.quiet"
                @click="clear"
            >
                Clear
            </button>
        </header>
        <ul :aria-label="title" :class="styles.tasks">
            <TaskCard
                v-for="task in tasks"
                :key="task.id"
                :task="task"
                :selected="task.id === selected?.id"
            />
        </ul>
    </section>
</template>
