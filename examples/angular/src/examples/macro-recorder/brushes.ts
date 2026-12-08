import {
    ChangeDetectionStrategy,
    Component,
    computed,
    input,
} from "@angular/core";
import { actions } from "./command";
import { INK_NAMES, INKS, type Ink, type Tool } from "./data";
import { styles } from "./styles";

@Component({
    selector: "example-brushes",
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: { class: "contents" },
    template: `
        <div [class]="styles.toolbar">
            <div role="radiogroup" aria-label="Brush" [class]="styles.brushes">
                @for (name of inks; track name) {
                    <button
                        type="button"
                        role="radio"
                        [attr.aria-checked]="tool() === name"
                        [attr.aria-label]="names[name]"
                        [class]="styles.swatch(name)"
                        (click)="actions.brush.pick(name)"
                    ></button>
                }
                <button
                    type="button"
                    role="radio"
                    [attr.aria-checked]="tool() === 'eraser'"
                    [class]="styles.eraser"
                    (click)="actions.brush.pick('eraser')"
                >
                    Eraser
                </button>
            </div>
            <button type="button" [class]="styles.quiet" (click)="actions.canvas.fill({ ink: ink() })">
                Fill
            </button>
            <button type="button" [class]="styles.quiet" (click)="actions.canvas.clear()">
                Clear
            </button>
        </div>
    `,
})
export class Brushes {
    readonly tool = input.required<Tool>();

    protected readonly styles = styles;
    protected readonly actions = actions;
    protected readonly inks = INKS;
    protected readonly names = INK_NAMES;

    /** What Fill paints with: the brush's ink, or the first one under the eraser. */
    protected readonly ink = computed<Ink>(() => {
        const tool = this.tool();
        return tool === "eraser" ? "ink" : tool;
    });
}
