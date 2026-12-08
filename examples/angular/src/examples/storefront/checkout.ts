import {
    ChangeDetectionStrategy,
    Component,
    computed,
    input,
    signal,
} from "@angular/core";
import { aborted } from "./aborted";
import { actions, injectTransition } from "./command";
import { Coupon } from "./coupon";
import { money, type Product } from "./data";
import { Shipping } from "./shipping";
import { styles } from "./styles";

@Component({
    selector: "example-checkout",
    imports: [Coupon, Shipping],
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: { class: "contents" },
    template: `
        <section data-testid="card" [class]="styles.checkout">
            <h2 [class]="styles.title">Cart</h2>
            <ul aria-label="Cart" [class]="styles.cart">
                @for (line of lines(); track line.id) {
                    <li [class]="styles.line">
                        <span [class]="styles.name">{{ line.name }} × {{ line.inCart }}</span>
                        <span [class]="styles.price">{{ money(line.price * line.inCart) }}</span>
                    </li>
                }
            </ul>
            @if (lines().length === 0) {
                <p [class]="styles.hint">Your cart is empty.</p>
            }

            <example-coupon [discount]="discount()" [checks]="couponChecks()" />
            <example-shipping [shipping]="shipping()" />

            <p [class]="styles.total">
                Total
                <output aria-label="Total">{{ money(total()) }}</output>
            </p>
            <!-- Not disabled while it runs, on purpose: the bus is what refuses the second call. -->
            <button
                type="button"
                [attr.aria-busy]="placing()"
                [class]="styles.button"
                [disabled]="lines().length === 0"
                (click)="place()"
            >
                {{ placing() ? "Placing order…" : "Place order" }}
            </button>
            <p [class]="styles.counters">
                Orders placed
                <output aria-label="Orders placed" [class]="styles.counter">{{ orders() }}</output>
                Clicks ignored
                <output aria-label="Clicks ignored" [class]="styles.counter">{{ ignored() }}</output>
            </p>
        </section>
    `,
})
export class Checkout {
    readonly products = input.required<Product[]>();
    readonly discount = input<number>();
    readonly shipping = input<number>();
    readonly orders = input.required<number>();
    readonly couponChecks = input.required<number>();

    protected readonly styles = styles;
    protected readonly money = money;
    protected readonly ignored = signal(0);
    protected readonly placing = injectTransition(["order.place"]);

    protected readonly lines = computed(() =>
        this.products().filter(({ inCart }) => inCart > 0),
    );

    protected readonly total = computed(() => {
        const subtotal = this.lines().reduce(
            (sum, { price, inCart }) => sum + price * inCart,
            0,
        );
        const saved = (subtotal * (this.discount() ?? 0)) / 100;
        return subtotal - saved + (this.shipping() ?? 0);
    });

    protected place(): void {
        actions.order
            .place()
            .catch(aborted(() => this.ignored.update((count) => count + 1)));
    }
}
