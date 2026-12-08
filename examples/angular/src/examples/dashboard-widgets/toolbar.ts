import { ChangeDetectionStrategy, Component, computed } from "@angular/core";
import { actions, command, injectInstances } from "./command";
import { METRICS } from "./data";
import { styles } from "./styles";

/**
 * The toolbar receives no input and keeps no list. `injectInstances("widget")` is the widgets that
 * have a handler registered right now: mount one and it appears here, unmount it and it is gone.
 */
@Component({
    selector: "example-toolbar",
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: { class: "contents" },
    template: `
        <div data-testid="card" role="toolbar" aria-label="Dashboard" [class]="styles.toolbar">
            <div [class]="styles.row">
                <h1 [class]="styles.heading">Dashboard</h1>
                <p [class]="styles.count">
                    <output aria-label="Mounted widgets">{{ widgets().length }}</output>
                    widgets
                </p>
                <button type="button" [class]="styles.button" (click)="refreshAll()">
                    Refresh all
                </button>
                <!-- without an instanceId, cancel reaches every instance of the command -->
                <button
                    type="button"
                    [class]="styles.quiet"
                    (click)="command.cancel('widget.refresh')"
                >
                    Cancel all
                </button>
            </div>
            <div [class]="styles.row">
                <span [class]="styles.label">Refresh</span>
                @for (widget of widgets(); track widget.id) {
                    <button
                        type="button"
                        [attr.aria-label]="'Refresh ' + widget.label"
                        [class]="styles.chip"
                        (click)="refresh(widget.id)"
                    >
                        {{ widget.label }}
                    </button>
                }
                @if (missing().length > 0) {
                    <span [class]="styles.labelEnd">Add</span>
                }
                @for (metric of missing(); track metric.id) {
                    <button
                        type="button"
                        [attr.aria-label]="'Add ' + metric.label"
                        [class]="styles.add"
                        (click)="actions.dashboard.add(metric.id)"
                    >
                        + {{ metric.label }}
                    </button>
                }
            </div>
        </div>
    `,
})
export class Toolbar {
    protected readonly styles = styles;
    protected readonly actions = actions;
    protected readonly command = command;

    protected readonly widgets = injectInstances("widget");
    protected readonly missing = computed(() =>
        METRICS.filter(
            (metric) =>
                !this.widgets().some((widget) => widget.id === metric.id),
        ),
    );

    protected refresh(instanceId: string): void {
        actions.widget.refresh(undefined, { instanceId });
    }

    protected refreshAll(): void {
        // one call per widget: each has its own lane and its own spinner
        for (const { id } of this.widgets()) this.refresh(id);
    }
}
