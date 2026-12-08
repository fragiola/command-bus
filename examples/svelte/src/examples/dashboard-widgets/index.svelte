<script lang="ts">
    import { useHandle } from "./command";
    import { INITIAL, METRICS } from "./data";
    import { styles } from "./styles";
    import Toolbar from "./toolbar.svelte";
    import Widget from "./widget.svelte";

    let mounted = $state([...INITIAL]);

    useHandle(
        "dashboard.add",
        (id) => {
            mounted.push(id);
        },
        { sync: true },
    );
    useHandle(
        "dashboard.remove",
        (id) => {
            mounted = mounted.filter((other) => other !== id);
        },
        { sync: true },
    );
</script>

<div class={styles.root}>
    <!-- The toolbar is told nothing about the widgets below: it finds them on the bus. -->
    <Toolbar />
    <div class={styles.grid}>
        {#each METRICS.filter(({ id }) => mounted.includes(id)) as metric (metric.id)}
            <Widget {metric} />
        {/each}
    </div>
</div>
