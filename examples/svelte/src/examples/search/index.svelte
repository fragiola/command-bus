<script lang="ts">
    import { isAborted } from "@fragiola/command-bus-svelte";
    import { findFruits } from "../_kit/fruits";
    import { sleep } from "../_kit/sleep";
    import { actions, useHandle, useTransition } from "./command";
    import { styles } from "./styles";

    let term = $state("");
    let results = $state<string[]>([]);
    let requests = $state(0);
    let superseded = $state(0);

    // executing from the first keystroke: the time spent debounced counts
    const searching = useTransition(["search.run"]);

    // Runs 250 ms after the last keystroke, and a new run aborts the one in flight.
    useHandle(
        "search.run",
        async (wanted, { signal }) => {
            requests += 1;
            // a real handler passes the signal to fetch
            await sleep(600, signal);
            return findFruits(wanted);
        },
        { debounce: 250, concurrency: "latest" },
    );

    function search(wanted: string) {
        term = wanted;

        actions.search.run(wanted).then(
            (found) => {
                results = found;
            },
            (error) => {
                // a superseded call rejects: its results never render
                if (!isAborted(error)) throw error;
                superseded += 1;
            },
        );
    }
</script>

<div class={styles.root}>
    <section data-testid="card" class={styles.card}>
        <label class={styles.field}>
            <span class={styles.label}>Search fruit</span>
            <input
                type="search"
                class={styles.input}
                value={term}
                oninput={(event) => search(event.currentTarget.value)}
            />
        </label>
        <ul
            aria-label="Results"
            aria-busy={searching.current}
            class={styles.results}
        >
            {#each results as fruit (fruit)}
                <li>{fruit}</li>
            {/each}
        </ul>
        <div class={styles.stats}>
            <span>
                Requests: <output aria-label="Requests">{requests}</output>
            </span>
            <span>
                Superseded:
                <output aria-label="Superseded">{superseded}</output>
            </span>
        </div>
    </section>
</div>
