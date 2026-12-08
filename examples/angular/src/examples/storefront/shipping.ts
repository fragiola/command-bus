import {
    ChangeDetectionStrategy,
    Component,
    computed,
    input,
    signal,
} from "@angular/core";
import { aborted } from "./aborted";
import { actions, command, injectTransition } from "./command";
import { money } from "./data";
import { styles } from "./styles";

@Component({
    selector: "example-shipping",
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: { class: "contents" },
    template: `
        <p [class]="styles.line">
            Shipping
            <output
                aria-label="Shipping status"
                [attr.data-stopped]="stopped() ? '' : null"
                [class]="styles.note"
            >{{ status() }}</output>
            @if (estimating()) {
                <button
                    type="button"
                    [class]="styles.quiet"
                    (click)="command.cancel('shipping.estimate')"
                >
                    Cancel
                </button>
            } @else {
                <button type="button" [class]="styles.quiet" (click)="estimate()">
                    {{ stopped() ? "Try again" : "Estimate" }}
                </button>
            }
        </p>
    `,
})
export class Shipping {
    readonly shipping = input<number>();

    protected readonly styles = styles;
    protected readonly command = command;
    protected readonly stopped = signal<string | undefined>(undefined);
    protected readonly estimating = injectTransition(["shipping.estimate"]);

    protected readonly status = computed(() => {
        const shipping = this.shipping();
        if (this.estimating()) return "Asking the carrier…";
        return (
            this.stopped() ??
            (shipping === undefined ? "Not estimated" : money(shipping))
        );
    });

    protected estimate(): void {
        this.stopped.set(undefined);
        // the reason tells a timeout from a cancel
        actions.shipping
            .estimate()
            .catch(
                aborted((reason) =>
                    this.stopped.set(
                        reason === "timeout" ? "Timed out" : "Cancelled",
                    ),
                ),
            );
    }
}
