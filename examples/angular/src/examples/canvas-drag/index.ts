import { ChangeDetectionStrategy, Component, signal } from "@angular/core";
import { sleep } from "../_kit/sleep";
import { injectHandle, injectTransition } from "./command";
import { NOTES } from "./data";
import { StickyNote } from "./sticky-note";
import { styles } from "./styles";

@Component({
    selector: "example-canvas-drag",
    imports: [StickyNote],
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: { class: "contents" },
    template: `
        <div [class]="styles.root">
            <header data-testid="card" [class]="styles.bar">
                <h1 [class]="styles.title">Sticky notes</h1>
                <output
                    aria-label="Board status"
                    [attr.data-running]="saving() ? '' : null"
                    [class]="styles.status"
                >{{ saving() ? "Saving…" : saves() > 0 ? "Saved" : "No changes" }}</output>
                <p [class]="styles.counters">
                    Moves
                    <output aria-label="Moves" [class]="styles.counter">{{ moves() }}</output>
                    Saves
                    <output aria-label="Saves" [class]="styles.counter">{{ saves() }}</output>
                </p>
            </header>
            <section #board data-testid="card" aria-label="Board" [class]="styles.board">
                @for (note of notes(); track note.id) {
                    <example-sticky-note [note]="note" [top]="note.id === top()" [board]="board" />
                }
                <p [class]="styles.hint">Drag a note, or focus one and press the arrow keys.</p>
            </section>
        </div>
    `,
})
export default class CanvasDrag {
    protected readonly styles = styles;
    protected readonly notes = signal(NOTES);
    protected readonly top = signal<string | undefined>(undefined);
    protected readonly moves = signal(0);
    protected readonly saves = signal(0);

    // true from the first move of a drag until its save settles: waiting counts as executing
    protected readonly saving = injectTransition(["board.save"]);

    constructor() {
        // A sync action: a map lookup and this call, in the caller's stack. No promise, no
        // policy, no transition: the note is where the pointer is before the frame is painted.
        injectHandle(
            "note.move",
            ({ id, x, y }) => {
                this.notes.update((all) =>
                    all.map((note) =>
                        note.id === id ? { ...note, x, y } : note,
                    ),
                );
                this.top.set(id);
                this.moves.update((count) => count + 1);
            },
            { sync: true },
        );

        // The request. `debounce` waits for the dragging to pause; `queue-latest` keeps one save
        // running and at most one waiting, the newest, when the dragging goes on during a save.
        injectHandle(
            "board.save",
            async (_payload, { signal }) => {
                this.saves.update((count) => count + 1);
                // a real handler would send `this.notes()` here: it reads the signal as it runs
                await sleep(600, signal);
            },
            { debounce: 500, concurrency: "queue-latest" },
        );
    }
}
