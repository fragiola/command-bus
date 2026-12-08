<script lang="ts">
    import { actions, useTransition } from "./command";
    import { styles } from "./styles";

    let title = $state("");
    const adding = useTransition(["task.add"]);

    function submit(event: SubmitEvent) {
        event.preventDefault();
        if (!title.trim()) return;
        actions.task.add({ title: title.trim(), owner: "you" });
        title = "";
    }
</script>

<form class={styles.newTask} onsubmit={submit}>
    <input
        aria-label="New task"
        placeholder="Add a task…"
        autocomplete="off"
        class={styles.input}
        bind:value={title}
    />
    <button type="submit" aria-busy={adding.current} class={styles.button}>
        Add task
    </button>
</form>
