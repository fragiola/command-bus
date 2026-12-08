import {
    ChangeDetectionStrategy,
    Component,
    computed,
    input,
    signal,
} from "@angular/core";
import { isAborted } from "@fragiola/command-bus-angular";
import { actions, injectTransition } from "./command";
import type { Product } from "./data";
import { ProductRow } from "./product-row";
import { styles } from "./styles";

@Component({
    selector: "example-catalog",
    imports: [ProductRow],
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: { class: "contents" },
    template: `
        <section data-testid="card" [class]="styles.catalog">
            <header [class]="styles.header">
                <h2 [class]="styles.title">Products</h2>
                <p [class]="styles.counters">
                    Requests sent
                    <output aria-label="Requests sent" [class]="styles.counter">{{ searches() }}</output>
                    Calls superseded
                    <output aria-label="Calls superseded" [class]="styles.counter">{{ superseded() }}</output>
                </p>
            </header>
            <input
                #box
                type="search"
                aria-label="Search products"
                [attr.aria-busy]="searching()"
                placeholder="Search products…"
                autocomplete="off"
                [class]="styles.input"
                [value]="term()"
                (input)="search(box.value)"
            />
            <ul aria-label="Products" [class]="styles.products">
                @for (product of shown(); track product.id) {
                    <example-product-row [product]="product" />
                }
            </ul>
            @if (shown().length === 0) {
                <p [class]="styles.hint">Nothing matches “{{ term() }}”.</p>
            }
        </section>
    `,
})
export class Catalog {
    readonly products = input.required<Product[]>();
    readonly searches = input.required<number>();

    protected readonly styles = styles;
    protected readonly term = signal("");
    protected readonly superseded = signal(0);
    protected readonly searching = injectTransition(["catalog.search"]);

    /** The ids the last search answered; none until one does. */
    private readonly found = signal<string[] | undefined>(undefined);

    protected readonly shown = computed(() => {
        const found = this.found();
        return this.products().filter(({ id }) => !found || found.includes(id));
    });

    protected search(next: string): void {
        this.term.set(next);
        // Every keystroke calls the command. A call replaced by a newer one rejects with
        // `superseded`: its results never render, and most never became a request at all.
        actions.catalog.search(next).then(
            (found) => this.found.set(found),
            (error) => {
                if (!isAborted(error)) throw error;
                this.superseded.update((count) => count + 1);
            },
        );
    }
}
