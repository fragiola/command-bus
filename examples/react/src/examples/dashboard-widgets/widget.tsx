import { isAborted } from "@fragiola/command-bus-react";
import { useState } from "react";
import { sleep } from "../_kit/sleep";
import { actions, command, useHandle, useTransition } from "./command";
import { type Metric, readings } from "./data";
import { styles } from "./styles";

/** How long the fake server takes to answer a refresh. */
const REFRESH_MS = 900;

export function Widget({ metric }: { metric: Metric }) {
    const { id, label } = metric;
    const [refreshes, setRefreshes] = useState(0);
    const [cancelled, setCancelled] = useState(false);

    // the default transition key of a scoped command: [command, instanceId]
    const refreshing = useTransition(["widget.refresh", id]);

    // Every widget registers the same command under its own instanceId. `meta.label` is what
    // the toolbar shows for it. `latest` is per instance: a second refresh of this widget
    // aborts its first, and never touches the widget next to it.
    useHandle(
        "widget.refresh",
        async (_payload, { signal }) => {
            setCancelled(false);
            try {
                await sleep(REFRESH_MS, signal);
            } catch (error) {
                // the signal's reason says why the bus stopped this call
                if (isAborted(error) && error.reason === "cancelled") {
                    setCancelled(true);
                }
                throw error;
            }
            setRefreshes((count) => count + 1);
        },
        { instanceId: id, meta: { label }, concurrency: "latest" },
    );

    const series = readings(metric, refreshes);
    const value = series.at(-1) ?? 0;
    const previous = series.at(-2) ?? value;
    const change = ((value - previous) / previous) * 100;
    const good = change >= 0 === (metric.rising === "good");
    const peak = Math.max(...series);

    return (
        <section
            data-testid="card"
            aria-label={label}
            aria-busy={refreshing}
            className={styles.widget}
        >
            <header className={styles.widgetHeader}>
                <h2 className={styles.title}>{label}</h2>
                <button
                    type="button"
                    aria-label={`Remove ${label}`}
                    className={styles.icon}
                    onClick={() => actions.dashboard.remove(id)}
                >
                    ×
                </button>
            </header>
            <p className={styles.reading}>
                <span className={styles.value}>{metric.format(value)}</span>
                <span
                    data-good={good ? "" : undefined}
                    className={styles.change}
                >
                    {change >= 0 ? "▲" : "▼"} {Math.abs(change).toFixed(1)}%
                </span>
            </p>
            <div aria-hidden="true" className={styles.chart}>
                {series.map((reading, index) => (
                    <span
                        // biome-ignore lint/suspicious/noArrayIndexKey: a bar is its place in the chart
                        key={index}
                        className={styles.bar}
                        style={{ height: `${(reading / peak) * 100}%` }}
                    />
                ))}
            </div>
            <footer className={styles.widgetFooter}>
                <output
                    aria-label={`${label} status`}
                    data-running={refreshing ? "" : undefined}
                    className={styles.status}
                >
                    {refreshing
                        ? "Refreshing…"
                        : cancelled
                          ? "Cancelled"
                          : `Refreshes: ${refreshes}`}
                </output>
                {refreshing ? (
                    <button
                        type="button"
                        aria-label={`Cancel ${label}`}
                        className={styles.quiet}
                        onClick={() =>
                            // only this widget's call: cancel narrowed by instance
                            command.cancel("widget.refresh", { instanceId: id })
                        }
                    >
                        Cancel
                    </button>
                ) : (
                    <button
                        type="button"
                        aria-label={`Refresh ${label}`}
                        className={styles.quiet}
                        onClick={() =>
                            actions.widget.refresh(undefined, {
                                instanceId: id,
                            })
                        }
                    >
                        Refresh
                    </button>
                )}
            </footer>
        </section>
    );
}
