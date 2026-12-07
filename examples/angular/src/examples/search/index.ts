import { ChangeDetectionStrategy, Component, signal } from "@angular/core";
import { isAborted } from "@fragiola/command-bus-angular";
import { findFruits } from "../_kit/fruits";
import { sleep } from "../_kit/sleep";
import { actions, injectHandle, injectTransition } from "./command";
import { styles } from "./styles";

@Component({
    selector: "example-search",
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: { class: "contents" },
    template: `
        <div [class]="styles.root">
            <section data-testid="card" [class]="styles.card">
                <label [class]="styles.field">
                    <span [class]="styles.label">Search fruit</span>
                    <input
                        #box
                        type="search"
                        [class]="styles.input"
                        [value]="term()"
                        (input)="search(box.value)"
                    />
                </label>
                <ul aria-label="Results" [attr.aria-busy]="searching()" [class]="styles.results">
                    @for (fruit of results(); track fruit) {
                        <li>{{ fruit }}</li>
                    }
                </ul>
                <div [class]="styles.stats">
                    <span>Requests: <output aria-label="Requests">{{ requests() }}</output></span>
                    <span>Superseded: <output aria-label="Superseded">{{ superseded() }}</output></span>
                </div>
            </section>
        </div>
    `,
})
export default class Search {
    protected readonly styles = styles;
    protected readonly term = signal("");
    protected readonly results = signal<string[]>([]);
    protected readonly requests = signal(0);
    protected readonly superseded = signal(0);

    // executing from the first keystroke: the time spent debounced counts
    protected readonly searching = injectTransition(["search.run"]);

    constructor() {
        // Runs 250 ms after the last keystroke, and a new run aborts the one in flight.
        injectHandle(
            "search.run",
            async (wanted, { signal }) => {
                this.requests.update((count) => count + 1);
                // a real handler passes the signal to fetch
                await sleep(600, signal);
                return findFruits(wanted);
            },
            { debounce: 250, concurrency: "latest" },
        );
    }

    protected search(wanted: string): void {
        this.term.set(wanted);

        actions.search.run(wanted).then(
            (found) => this.results.set(found),
            (error) => {
                // a superseded call rejects: its results never render
                if (!isAborted(error)) throw error;
                this.superseded.update((count) => count + 1);
            },
        );
    }
}
