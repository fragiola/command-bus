<script setup lang="ts">
import { computed } from "vue";
import { actions, taskKey, useTransition } from "./command";
import { neighbour, OWNERS, type Task } from "./data";
import { styles } from "./styles";

const props = defineProps<{ task: Task; selected: boolean }>();

// true while any call tracked under this task's key is waiting or running
const saving = useTransition(() => taskKey(props.task.id));
const back = computed(() => neighbour(props.task.column, -1));
const forward = computed(() => neighbour(props.task.column, 1));

function move(to: typeof back.value) {
    if (!to) return;
    actions.task.move(
        { id: props.task.id, to: to.id },
        { transition: taskKey(props.task.id) },
    );
}

function remove() {
    actions.task.remove(
        { id: props.task.id },
        { transition: taskKey(props.task.id) },
    );
}
</script>

<template>
    <li
        :aria-busy="saving"
        :data-selected="selected ? '' : undefined"
        :class="styles.task"
    >
        <button
            type="button"
            :aria-pressed="selected"
            :class="styles.taskTitle"
            @click="actions.task.select(task.id)"
        >
            {{ task.title }}
        </button>
        <div :class="styles.taskFooter">
            <span :class="styles.owner[task.owner]">
                {{ OWNERS[task.owner] }}
            </span>
            <span v-if="saving" :class="styles.saving">Saving…</span>
            <span :class="styles.taskActions">
                <button
                    type="button"
                    :aria-label="`Move ${task.title} back`"
                    :class="styles.icon"
                    :disabled="!back"
                    @click="move(back)"
                >
                    ←
                </button>
                <button
                    type="button"
                    :aria-label="`Move ${task.title} forward`"
                    :class="styles.icon"
                    :disabled="!forward"
                    @click="move(forward)"
                >
                    →
                </button>
                <button
                    type="button"
                    :aria-label="`Remove ${task.title}`"
                    :class="styles.icon"
                    @click="remove"
                >
                    ×
                </button>
            </span>
        </div>
    </li>
</template>
