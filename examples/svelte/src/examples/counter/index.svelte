<script lang="ts">
    import { sleep } from "../_kit/sleep";
    import { useHandle } from "./command";
    import Controls from "./controls.svelte";
    import { styles } from "./styles";

    let count = $state(0);

    // The handlers own the state. Each registers once and always reads the current count.
    useHandle("counter.increment", () => {
        count += 1;
    });
    useHandle("counter.decrement", () => {
        count -= 1;
    });

    // A slow command: a second Reset while one runs is dropped, not queued.
    useHandle(
        "counter.reset",
        async (_payload, { signal }) => {
            await sleep(600, signal);
            count = 0;
        },
        { concurrency: "drop" },
    );
</script>

<div class={styles.root}>
    <section data-testid="card" class={styles.card}>
        <h2 class={styles.title}>Counter</h2>
        <output aria-label="Count" class={styles.count}>{count}</output>
        <Controls />
    </section>
</div>
