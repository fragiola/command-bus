import {
    ChangeDetectionStrategy,
    Component,
    computed,
    input,
} from "@angular/core";
import { actions } from "./command";
import { NOTE, type Note, STEP } from "./data";
import { styles } from "./styles";

/** The move of each arrow key, in steps. */
const ARROWS: Record<string, [x: number, y: number]> = {
    ArrowLeft: [-1, 0],
    ArrowRight: [1, 0],
    ArrowUp: [0, -1],
    ArrowDown: [0, 1],
};

@Component({
    selector: "example-sticky-note",
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: { class: "contents" },
    template: `
        <button
            type="button"
            [attr.aria-label]="note().text"
            [attr.data-top]="top() ? '' : null"
            [class]="styles.note[note().tone]"
            [style.width.px]="size.width"
            [style.height.px]="size.height"
            [style.transform]="transform()"
            (pointerdown)="onPointerDown($event)"
            (pointermove)="onPointerMove($event)"
            (pointerup)="grip = undefined"
            (pointercancel)="grip = undefined"
            (keydown)="onKeyDown($event)"
        >
            <span [class]="styles.text">{{ note().text }}</span>
            <span [class]="styles.place">{{ place() }}</span>
        </button>
    `,
})
export class StickyNote {
    readonly note = input.required<Note>();
    readonly top = input.required<boolean>();
    /** The board the note stays inside. */
    readonly board = input.required<HTMLElement>();

    protected readonly styles = styles;
    protected readonly size = NOTE;

    // where the pointer holds the note, while it is dragged
    protected grip: { x: number; y: number } | undefined;

    protected readonly transform = computed(
        () => `translate(${this.note().x}px, ${this.note().y}px)`,
    );
    protected readonly place = computed(
        () => `${Math.round(this.note().x)}, ${Math.round(this.note().y)}`,
    );

    /** Both commands of a move: the position now, the save whenever the bus decides. */
    private moveTo(x: number, y: number): void {
        const { clientWidth, clientHeight } = this.board();
        actions.note.move({
            id: this.note().id,
            x: Math.max(0, Math.min(x, clientWidth - NOTE.width)),
            y: Math.max(0, Math.min(y, clientHeight - NOTE.height)),
        });
        // called on every move, it runs once: see the handler's options
        actions.board.save();
    }

    protected onPointerDown(event: PointerEvent): void {
        (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
        this.grip = {
            x: event.clientX - this.note().x,
            y: event.clientY - this.note().y,
        };
    }

    protected onPointerMove(event: PointerEvent): void {
        if (!this.grip) return;
        this.moveTo(event.clientX - this.grip.x, event.clientY - this.grip.y);
    }

    protected onKeyDown(event: KeyboardEvent): void {
        const arrow = ARROWS[event.key];
        if (!arrow) return;
        event.preventDefault();
        const { x, y } = this.note();
        this.moveTo(x + arrow[0] * STEP, y + arrow[1] * STEP);
    }
}
