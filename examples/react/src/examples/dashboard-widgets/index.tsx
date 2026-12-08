import { useState } from "react";
import { useHandle } from "./command";
import { INITIAL, METRICS } from "./data";
import { styles } from "./styles";
import { Toolbar } from "./toolbar";
import { Widget } from "./widget";

export default function DashboardWidgets() {
    const [mounted, setMounted] = useState(INITIAL);

    useHandle("dashboard.add", (id) => setMounted((ids) => [...ids, id]), {
        sync: true,
    });
    useHandle(
        "dashboard.remove",
        (id) => setMounted((ids) => ids.filter((other) => other !== id)),
        { sync: true },
    );

    return (
        <div className={styles.root}>
            {/* The toolbar is told nothing about the widgets below: it finds them on the bus. */}
            <Toolbar />
            <div className={styles.grid}>
                {METRICS.filter(({ id }) => mounted.includes(id)).map(
                    (metric) => (
                        <Widget key={metric.id} metric={metric} />
                    ),
                )}
            </div>
        </div>
    );
}
