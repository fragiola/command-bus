import { ChangeDetectionStrategy, Component } from "@angular/core";
import { actions, injectTransition } from "./command";
import { styles } from "./styles";

/** The buttons only dispatch: they know the commands, not who handles them. */
@Component({
    selector: "example-counter-controls",
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: { class: "contents" },
    template: `
        <div [class]="styles.row">
            <button type="button" [class]="styles.button" (click)="actions.counter.decrement()">
                Decrement
            </button>
            <button type="button" [class]="styles.button" (click)="actions.counter.increment()">
                Increment
            </button>
            <button
                type="button"
                [class]="styles.quiet"
                [disabled]="resetting()"
                [attr.aria-busy]="resetting()"
                (click)="actions.counter.reset()"
            >
                Reset
            </button>
        </div>
    `,
})
export class Controls {
    protected readonly styles = styles;
    protected readonly actions = actions;

    // true from the moment a reset is accepted until it settles
    protected readonly resetting = injectTransition(["counter.reset"]);
}
