<script lang="ts">
    import { isAborted } from "@fragiola/command-bus-svelte";
    import { sleep } from "../_kit/sleep";
    import { actions, command, useHandle, useTransition } from "./command";
    import { type Metric, readings } from "./data";
    import { styles } from "./styles";

    let { metric }: { metric: Metric } = $props();

    /** How long the fake server takes to answer a refresh. */
    const REFRESH_MS = 900;

    let refreshes = $state(0);
    let cancelled = $state(false);

    // the default transition key of a scoped command: [command, instanceId]
    const refreshing = useTransition(() => ["widget.refresh", metric.id]);

    // Every widget registers the same command under its own instanceId. `meta.label` is what
    // the toolbar shows for it. `latest` is per instance: a second refresh of this widget
    // aborts its first, and never touches the widget next to it.
    useHandle(
        "widget.refresh",
        async (_payload, { signal }) => {
            cancelled = false;
            try {
                await sleep(REFRESH_MS, signal);
            } catch (error) {
                // the signal's reason says why the bus stopped this call
                if (isAborted(error) && error.reason === "cancelled") {
                    cancelled = true;
                }
                throw error;
            }
            refreshes += 1;
        },
        () => ({
            instanceId: metric.id,
            meta: { label: metric.label },
            concurrency: "latest",
        }),
    );

    function refresh() {
        actions.widget.refresh(undefined, { instanceId: metric.id });
    }

    const series = $derived(readings(metric, refreshes));
    const value = $derived(series.at(-1) ?? 0);
    const change = $derived.by(() => {
        const previous = series.at(-2) ?? value;
        return ((value - previous) / previous) * 100;
    });
    const good = $derived(change >= 0 === (metric.rising === "good"));
    const peak = $derived(Math.max(...series));
</script>

<section
    data-testid="card"
    aria-label={metric.label}
    aria-busy={refreshing.current}
    class={styles.widget}
>
    <header class={styles.widgetHeader}>
        <h2 class={styles.title}>{metric.label}</h2>
        <button
            type="button"
            aria-label={`Remove ${metric.label}`}
            class={styles.icon}
            onclick={() => actions.dashboard.remove(metric.id)}
        >
            ×
        </button>
    </header>
    <p class={styles.reading}>
        <span class={styles.value}>{metric.format(value)}</span>
        <span data-good={good ? "" : undefined} class={styles.change}>
            {change >= 0 ? "▲" : "▼"}
            {Math.abs(change).toFixed(1)}%
        </span>
    </p>
    <div aria-hidden="true" class={styles.chart}>
        <!-- keyed by its place: a bar is its place in the chart -->
        {#each series as reading, index (index)}
            <span
                class={styles.bar}
                style:height={`${(reading / peak) * 100}%`}
            ></span>
        {/each}
    </div>
    <footer class={styles.widgetFooter}>
        <output
            aria-label={`${metric.label} status`}
            data-running={refreshing.current ? "" : undefined}
            class={styles.status}
        >
            {refreshing.current
                ? "Refreshing…"
                : cancelled
                  ? "Cancelled"
                  : `Refreshes: ${refreshes}`}
        </output>
        {#if refreshing.current}
            <!-- only this widget's call: cancel narrowed by instance -->
            <button
                type="button"
                aria-label={`Cancel ${metric.label}`}
                class={styles.quiet}
                onclick={() =>
                    command.cancel("widget.refresh", {
                        instanceId: metric.id,
                    })}
            >
                Cancel
            </button>
        {:else}
            <button
                type="button"
                aria-label={`Refresh ${metric.label}`}
                class={styles.quiet}
                onclick={refresh}
            >
                Refresh
            </button>
        {/if}
    </footer>
</section>
