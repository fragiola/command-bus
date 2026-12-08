import { ChangeDetectionStrategy, Component, input } from "@angular/core";
import { actions } from "./command";
import { INK_NAMES, type Ink, position, SIZE } from "./data";
import type { CanvasHandle } from "./inject-canvas";
import { styles } from "./styles";

/** The move of each arrow key, in cells. */
const ARROWS: Record<string, number> = {
    ArrowLeft: -1,
    ArrowRight: 1,
    ArrowUp: -SIZE,
    ArrowDown: SIZE,
};

@Component({
    selector: "example-canvas",
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: { class: "contents" },
    template: `
        <div
            #grid
            role="group"
            aria-label="Canvas"
            [class]="styles.grid"
            (keydown)="onKeyDown($event, grid)"
        >
            <!-- a pixel is its place on the canvas; one tab stop: the arrow keys do the rest -->
            @for (ink of canvas().pixels(); track $index) {
                <button
                    type="button"
                    [attr.data-cell]="$index"
                    [attr.tabindex]="$index === 0 ? 0 : -1"
                    [attr.aria-label]="label($index, ink)"
                    [class]="styles.pixel(ink)"
                    (pointerdown)="onPointerDown($event, $index)"
                    (pointerenter)="$event.buttons === 1 && apply($index)"
                    (click)="apply($index)"
                ></button>
            }
        </div>
    `,
})
export class Canvas {
    /**
     * The canvas's handle, whole: a stroke reads its signals as each pointer event runs, so the
     * click that follows a press sees the pixel that press just painted.
     */
    readonly canvas = input.required<CanvasHandle>();

    protected readonly styles = styles;

    protected label(cell: number, ink: Ink | null): string {
        return `Pixel ${position(cell)}: ${ink ? INK_NAMES[ink] : "empty"}`;
    }

    /** The brush on one pixel: a command, unless the pixel already is what it would become. */
    protected apply(cell: number): void {
        const { pixels, tool: brush } = this.canvas();
        const tool = brush();
        const ink = pixels()[cell];
        if (tool === "eraser") {
            if (ink) actions.pixel.erase({ cell });
        } else if (ink !== tool) {
            actions.pixel.paint({ cell, ink: tool });
        }
    }

    protected onPointerDown(event: PointerEvent, cell: number): void {
        // a touch would keep the pointer on this pixel: let the stroke go on
        (event.currentTarget as HTMLElement).releasePointerCapture(
            event.pointerId,
        );
        this.apply(cell);
    }

    /** The arrow keys walk the pixels; Enter and Space press the one in focus. */
    protected onKeyDown(event: KeyboardEvent, grid: HTMLElement): void {
        const step = ARROWS[event.key];
        const from = Number((event.target as HTMLElement).dataset.cell);
        if (step === undefined || Number.isNaN(from)) return;
        event.preventDefault();
        const to = grid.children[from + step];
        if (to instanceof HTMLElement) to.focus();
    }
}
