import {
    ChangeDetectionStrategy,
    Component,
    computed,
    input,
    signal,
} from "@angular/core";
import { isAborted } from "@fragiola/command-bus-angular";
import { sleep } from "../_kit/sleep";
import { actions, command, injectHandle, injectTransition } from "./command";
import { type Metric, readings } from "./data";
import { styles } from "./styles";

/** How long the fake server takes to answer a refresh. */
const REFRESH_MS = 900;

@Component({
    selector: "example-widget",
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: { class: "contents" },
    template: `
        <section
            data-testid="card"
            [attr.aria-label]="metric().label"
            [attr.aria-busy]="refreshing()"
            [class]="styles.widget"
        >
            <header [class]="styles.widgetHeader">
                <h2 [class]="styles.title">{{ metric().label }}</h2>
                <button
                    type="button"
                    [attr.aria-label]="'Remove ' + metric().label"
                    [class]="styles.icon"
                    (click)="actions.dashboard.remove(metric().id)"
                >
                    ×
                </button>
            </header>
            <p [class]="styles.reading">
                <span [class]="styles.value">{{ metric().format(value()) }}</span>
                <span [attr.data-good]="good() ? '' : null" [class]="styles.change">
                    {{ change() >= 0 ? "▲" : "▼" }} {{ amount() }}%
                </span>
            </p>
            <div aria-hidden="true" [class]="styles.chart">
                <!-- a bar is its place in the chart -->
                @for (reading of series(); track $index) {
                    <span [class]="styles.bar" [style.height.%]="(reading / peak()) * 100"></span>
                }
            </div>
            <footer [class]="styles.widgetFooter">
                <output
                    [attr.aria-label]="metric().label + ' status'"
                    [attr.data-running]="refreshing() ? '' : null"
                    [class]="styles.status"
                >{{ status() }}</output>
                @if (refreshing()) {
                    <button
                        type="button"
                        [attr.aria-label]="'Cancel ' + metric().label"
                        [class]="styles.quiet"
                        (click)="cancel()"
                    >
                        Cancel
                    </button>
                } @else {
                    <button
                        type="button"
                        [attr.aria-label]="'Refresh ' + metric().label"
                        [class]="styles.quiet"
                        (click)="refresh()"
                    >
                        Refresh
                    </button>
                }
            </footer>
        </section>
    `,
})
export class Widget {
    readonly metric = input.required<Metric>();

    protected readonly styles = styles;
    protected readonly actions = actions;
    private readonly refreshes = signal(0);
    private readonly cancelled = signal(false);

    // the default transition key of a scoped command: [command, instanceId]
    protected readonly refreshing = injectTransition(() => [
        "widget.refresh",
        this.metric().id,
    ]);

    protected readonly series = computed(() =>
        readings(this.metric(), this.refreshes()),
    );
    protected readonly value = computed(() => this.series().at(-1) ?? 0);
    protected readonly change = computed(() => {
        const previous = this.series().at(-2) ?? this.value();
        return ((this.value() - previous) / previous) * 100;
    });
    protected readonly amount = computed(() =>
        Math.abs(this.change()).toFixed(1),
    );
    protected readonly good = computed(
        () => this.change() >= 0 === (this.metric().rising === "good"),
    );
    protected readonly peak = computed(() => Math.max(...this.series()));

    protected readonly status = computed(() =>
        this.refreshing()
            ? "Refreshing…"
            : this.cancelled()
              ? "Cancelled"
              : `Refreshes: ${this.refreshes()}`,
    );

    constructor() {
        // Every widget registers the same command under its own instanceId. `meta.label` is what
        // the toolbar shows for it. `latest` is per instance: a second refresh of this widget
        // aborts its first, and never touches the widget next to it. The options come from an
        // input: a getter, read once the input is set.
        injectHandle(
            "widget.refresh",
            async (_payload, { signal }) => {
                this.cancelled.set(false);
                try {
                    await sleep(REFRESH_MS, signal);
                } catch (error) {
                    // the signal's reason says why the bus stopped this call
                    if (isAborted(error) && error.reason === "cancelled") {
                        this.cancelled.set(true);
                    }
                    throw error;
                }
                this.refreshes.update((count) => count + 1);
            },
            () => ({
                instanceId: this.metric().id,
                meta: { label: this.metric().label },
                concurrency: "latest",
            }),
        );
    }

    protected refresh(): void {
        actions.widget.refresh(undefined, { instanceId: this.metric().id });
    }

    protected cancel(): void {
        // only this widget's call: cancel narrowed by instance
        command.cancel("widget.refresh", { instanceId: this.metric().id });
    }
}
