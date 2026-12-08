<script lang="ts">
    import { actions, useTransition } from "./command";
    import type { ColumnId, Task } from "./data";
    import { styles } from "./styles";
    import TaskCard from "./task-card.svelte";

    let {
        id,
        title,
        tasks,
        selected,
    }: {
        id: ColumnId;
        title: string;
        tasks: Task[];
        selected: Task | undefined;
    } = $props();

    const clearing = useTransition(["board.clear"]);
</script>

<section data-testid="card" class={styles.column}>
    <header class={styles.panelHeader}>
        <h2 class={styles.title}>{title}</h2>
        <span class={styles.count}>{tasks.length}</span>
        {#if id === "done"}
            <button
                type="button"
                aria-label="Clear done tasks"
                aria-busy={clearing.current}
                class={styles.quiet}
                onclick={() => actions.board.clear()}
            >
                Clear
            </button>
        {/if}
    </header>
    <ul aria-label={title} class={styles.tasks}>
        {#each tasks as task (task.id)}
            <TaskCard {task} selected={task.id === selected?.id} />
        {/each}
    </ul>
</section>
