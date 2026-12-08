import {
    ChangeDetectionStrategy,
    Component,
    computed,
    signal,
} from "@angular/core";
import { injectHandle } from "./command";
import { INITIAL, METRICS } from "./data";
import { styles } from "./styles";
import { Toolbar } from "./toolbar";
import { Widget } from "./widget";

@Component({
    selector: "example-dashboard-widgets",
    imports: [Toolbar, Widget],
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: { class: "contents" },
    template: `
        <div [class]="styles.root">
            <!-- The toolbar is told nothing about the widgets below: it finds them on the bus. -->
            <example-toolbar />
            <div [class]="styles.grid">
                @for (metric of metrics(); track metric.id) {
                    <example-widget [metric]="metric" />
                }
            </div>
        </div>
    `,
})
export default class DashboardWidgets {
    protected readonly styles = styles;
    private readonly mounted = signal(INITIAL);

    protected readonly metrics = computed(() =>
        METRICS.filter(({ id }) => this.mounted().includes(id)),
    );

    constructor() {
        injectHandle(
            "dashboard.add",
            (id) => this.mounted.update((ids) => [...ids, id]),
            { sync: true },
        );
        injectHandle(
            "dashboard.remove",
            (id) =>
                this.mounted.update((ids) =>
                    ids.filter((other) => other !== id),
                ),
            { sync: true },
        );
    }
}
