<script lang="ts">
    import { actions, taskKey, useTransition } from "./command";
    import { neighbour, OWNERS, type Task } from "./data";
    import { styles } from "./styles";

    let { task, selected }: { task: Task; selected: boolean } = $props();

    // true while any call tracked under this task's key is waiting or running
    const saving = useTransition(() => taskKey(task.id));
    const back = $derived(neighbour(task.column, -1));
    const forward = $derived(neighbour(task.column, 1));

    function move(to: Task["column"]) {
        actions.task.move(
            { id: task.id, to },
            { transition: taskKey(task.id) },
        );
    }
</script>

<li
    aria-busy={saving.current}
    data-selected={selected ? "" : undefined}
    class={styles.task}
>
    <button
        type="button"
        aria-pressed={selected}
        class={styles.taskTitle}
        onclick={() => actions.task.select(task.id)}
    >
        {task.title}
    </button>
    <div class={styles.taskFooter}>
        <span class={styles.owner[task.owner]}>{OWNERS[task.owner]}</span>
        {#if saving.current}
            <span class={styles.saving}>Saving…</span>
        {/if}
        <span class={styles.taskActions}>
            <button
                type="button"
                aria-label={`Move ${task.title} back`}
                class={styles.icon}
                disabled={!back}
                onclick={() => back && move(back.id)}
            >
                ←
            </button>
            <button
                type="button"
                aria-label={`Move ${task.title} forward`}
                class={styles.icon}
                disabled={!forward}
                onclick={() => forward && move(forward.id)}
            >
                →
            </button>
            <button
                type="button"
                aria-label={`Remove ${task.title}`}
                class={styles.icon}
                onclick={() =>
                    actions.task.remove(
                        { id: task.id },
                        { transition: taskKey(task.id) },
                    )}
            >
                ×
            </button>
        </span>
    </div>
</li>
