import {
    afterRenderEffect,
    ChangeDetectionStrategy,
    Component,
    computed,
    type ElementRef,
    viewChild,
} from "@angular/core";
import { Brushes } from "./brushes";
import { Canvas } from "./canvas";
import { actions, command, injectTransition } from "./command";
import { INK_NAMES, type Ink, position } from "./data";
import { injectCanvas } from "./inject-canvas";
import { injectRecorder, type Step } from "./inject-recorder";
import { styles } from "./styles";

@Component({
    selector: "example-macro-recorder",
    imports: [Brushes, Canvas],
    changeDetection: ChangeDetectionStrategy.OnPush,
    // Ctrl or Cmd + Z: the keyboard sends the command the button sends.
    host: { class: "contents", "(window:keydown)": "onKeyDown($event)" },
    template: `
        <div [class]="styles.root">
            <section data-testid="card" [class]="styles.card">
                <example-brushes [tool]="canvas.tool()" />
                <example-canvas [canvas]="canvas" />
                <p [class]="styles.hint">
                    <output aria-label="Painted pixels">{{ painted() }}</output>
                    painted · click or drag to draw
                </p>
            </section>

            <section data-testid="card" [class]="styles.macro">
                <header [class]="styles.header">
                    <h2 [class]="styles.title">Macro</h2>
                    <output
                        aria-label="Recorder status"
                        [attr.data-status]="status()"
                        [class]="styles.status"
                    >{{ status() }}</output>
                </header>
                <div [class]="styles.row">
                    @if (recorder.recording()) {
                        <button type="button" [class]="styles.stop" (click)="actions.macro.stop()">
                            Stop
                        </button>
                    } @else {
                        <button
                            type="button"
                            [class]="styles.record"
                            [disabled]="replaying()"
                            (click)="actions.macro.record()"
                        >
                            Record
                        </button>
                    }
                    @if (replaying()) {
                        <button
                            type="button"
                            [class]="styles.quiet"
                            (click)="command.cancel('macro.replay')"
                        >
                            Stop replay
                        </button>
                    } @else {
                        <button
                            type="button"
                            [class]="styles.button"
                            [disabled]="recorder.recording() || recorder.macro().length === 0"
                            (click)="actions.macro.replay()"
                        >
                            Replay
                        </button>
                    }
                    <button
                        type="button"
                        [class]="styles.quiet"
                        [disabled]="replaying() || recorder.history().length === 0"
                        (click)="actions.history.undo()"
                    >
                        Undo
                    </button>
                </div>
                <!-- a recording only grows or loses its last step: a step is its place in it -->
                <ol #steps aria-label="Recorded steps" [class]="styles.steps">
                    @for (step of recorder.macro(); track $index) {
                        <li
                            [attr.aria-current]="recorder.playing() === $index ? 'step' : null"
                            [class]="styles.step"
                        >
                            <span [class]="styles.stepNumber">{{ $index + 1 }}</span>
                            <span [class]="styles.stepName">{{ step.command }}</span>
                            <span [class]="styles.stepDetail">{{ detailOf(step) }}</span>
                        </li>
                    }
                </ol>
                @if (recorder.macro().length === 0) {
                    <p [class]="styles.hint">
                        Press Record, draw, press Stop: Replay draws it again.
                    </p>
                }
            </section>
        </div>
    `,
})
export default class MacroRecorder {
    protected readonly styles = styles;
    protected readonly actions = actions;
    protected readonly command = command;

    // Two handles: one draws, the other records what was drawn. They share nothing but the bus.
    protected readonly canvas = injectCanvas();
    protected readonly recorder = injectRecorder();
    protected readonly replaying = injectTransition(["macro.replay"]);

    protected readonly painted = computed(
        () => this.canvas.pixels().filter(Boolean).length,
    );
    protected readonly status = computed(() =>
        this.recorder.recording()
            ? "Recording"
            : this.replaying()
              ? "Replaying"
              : "Idle",
    );

    private readonly steps =
        viewChild.required<ElementRef<HTMLOListElement>>("steps");

    constructor() {
        // The list follows the recording as it grows, and the replay as it plays.
        afterRenderEffect(() => {
            const shown =
                this.recorder.playing() ?? this.recorder.macro().length - 1;
            this.steps().nativeElement.children[shown]?.scrollIntoView({
                block: "nearest",
            });
        });
    }

    protected onKeyDown(event: KeyboardEvent): void {
        if (!(event.ctrlKey || event.metaKey) || event.key !== "z") return;
        event.preventDefault();
        actions.history.undo();
    }

    /** A step on one line: what was done, and to which pixel or with which ink. */
    protected detailOf({ payload }: Step): string {
        const { cell, ink } = (payload ?? {}) as { cell?: number; ink?: Ink };
        return [cell !== undefined && position(cell), ink && INK_NAMES[ink]]
            .filter(Boolean)
            .join(" · ");
    }
}
