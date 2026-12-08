import {
    ChangeDetectionStrategy,
    Component,
    computed,
    input,
    signal,
} from "@angular/core";
import { actions, injectTransition } from "./command";
import { styles } from "./styles";

@Component({
    selector: "example-coupon",
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: { class: "contents" },
    template: `
        <div [class]="styles.block">
            <div [class]="styles.row">
                <input
                    #box
                    aria-label="Coupon code"
                    autocomplete="off"
                    [class]="styles.input"
                    [value]="code()"
                    (input)="code.set(box.value)"
                />
                <button
                    type="button"
                    [attr.aria-busy]="checking()"
                    [class]="styles.quiet"
                    (click)="apply()"
                >
                    Apply coupon
                </button>
            </div>
            <p [class]="styles.line">
                <output aria-label="Coupon status" [class]="styles.note">{{ status() }}</output>
                <span [class]="styles.counters">
                    Clicks
                    <output aria-label="Coupon clicks" [class]="styles.counter">{{ clicks() }}</output>
                    Requests
                    <output aria-label="Coupon requests" [class]="styles.counter">{{ checks() }}</output>
                </span>
            </p>
        </div>
    `,
})
export class Coupon {
    readonly discount = input<number>();
    readonly checks = input.required<number>();

    protected readonly styles = styles;
    protected readonly code = signal("WELCOME10");
    protected readonly clicks = signal(0);
    protected readonly checking = injectTransition(["coupon.check"]);

    protected readonly status = computed(() => {
        const discount = this.discount();
        if (this.checking()) return "Checking…";
        if (discount === undefined) return "No coupon applied";
        return discount > 0 ? `${discount}% off` : "Not a valid code";
    });

    protected apply(): void {
        this.clicks.update((count) => count + 1);
        actions.coupon.check(this.code());
    }
}
