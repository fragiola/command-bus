import { ChangeDetectionStrategy, Component, signal } from "@angular/core";
import { sleep } from "../_kit/sleep";
import { injectHandle } from "./command";
import { Controls } from "./controls";
import { styles } from "./styles";

@Component({
    selector: "example-counter",
    imports: [Controls],
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: { class: "contents" },
    template: `
        <div [class]="styles.root">
            <section data-testid="card" [class]="styles.card">
                <h2 [class]="styles.title">Counter</h2>
                <output aria-label="Count" [class]="styles.count">{{ count() }}</output>
                <example-counter-controls />
            </section>
        </div>
    `,
})
export default class Counter {
    protected readonly styles = styles;
    protected readonly count = signal(0);

    constructor() {
        // The handlers own the state. Each registers once and reads the signal when it runs.
        injectHandle("counter.increment", () =>
            this.count.set(this.count() + 1),
        );
        injectHandle("counter.decrement", () =>
            this.count.set(this.count() - 1),
        );

        // A slow command: a second Reset while one runs is dropped, not queued.
        injectHandle(
            "counter.reset",
            async (_payload, { signal }) => {
                await sleep(600, signal);
                this.count.set(0);
            },
            { concurrency: "drop" },
        );
    }
}
