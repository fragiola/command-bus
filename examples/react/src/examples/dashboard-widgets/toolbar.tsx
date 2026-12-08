import { actions, command, useInstances } from "./command";
import { METRICS } from "./data";
import { styles } from "./styles";

/**
 * The toolbar receives no props and keeps no list. `useInstances("widget")` is the widgets that
 * have a handler registered right now: mount one and it appears here, unmount it and it is gone.
 */
export function Toolbar() {
    const widgets = useInstances("widget");
    const missing = METRICS.filter(
        (metric) => !widgets.some((widget) => widget.id === metric.id),
    );

    return (
        <div
            data-testid="card"
            role="toolbar"
            aria-label="Dashboard"
            className={styles.toolbar}
        >
            <div className={styles.row}>
                <h1 className={styles.heading}>Dashboard</h1>
                <p className={styles.count}>
                    <output aria-label="Mounted widgets">
                        {widgets.length}
                    </output>{" "}
                    widgets
                </p>
                <button
                    type="button"
                    className={styles.button}
                    onClick={() => {
                        // one call per widget: each has its own lane and its own spinner
                        for (const { id } of widgets) {
                            actions.widget.refresh(undefined, {
                                instanceId: id,
                            });
                        }
                    }}
                >
                    Refresh all
                </button>
                {/* without an instanceId, cancel reaches every instance of the command */}
                <button
                    type="button"
                    className={styles.quiet}
                    onClick={() => command.cancel("widget.refresh")}
                >
                    Cancel all
                </button>
            </div>
            <div className={styles.row}>
                <span className={styles.label}>Refresh</span>
                {widgets.map(({ id, label }) => (
                    <button
                        key={id}
                        type="button"
                        aria-label={`Refresh ${label}`}
                        className={styles.chip}
                        onClick={() =>
                            actions.widget.refresh(undefined, {
                                instanceId: id,
                            })
                        }
                    >
                        {label}
                    </button>
                ))}
                {missing.length > 0 && (
                    <span className={styles.labelEnd}>Add</span>
                )}
                {missing.map(({ id, label }) => (
                    <button
                        key={id}
                        type="button"
                        aria-label={`Add ${label}`}
                        className={styles.add}
                        onClick={() => actions.dashboard.add(id)}
                    >
                        + {label}
                    </button>
                ))}
            </div>
        </div>
    );
}
