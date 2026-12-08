import {
    type KeyboardEvent,
    type PointerEvent,
    type RefObject,
    useRef,
    useState,
} from "react";
import { sleep } from "../_kit/sleep";
import { actions, useHandle, useTransition } from "./command";
import { NOTE, NOTES, type Note, STEP } from "./data";
import { styles } from "./styles";

/** The move of each arrow key, in steps. */
const ARROWS: Record<string, [x: number, y: number]> = {
    ArrowLeft: [-1, 0],
    ArrowRight: [1, 0],
    ArrowUp: [0, -1],
    ArrowDown: [0, 1],
};

function StickyNote({
    note,
    top,
    board,
}: {
    note: Note;
    top: boolean;
    board: RefObject<HTMLDivElement | null>;
}) {
    // where the pointer holds the note, while it is dragged
    const grip = useRef<{ x: number; y: number }>(undefined);

    /** Both commands of a move: the position now, the save whenever the bus decides. */
    function moveTo(x: number, y: number) {
        const width = board.current?.clientWidth ?? 0;
        const height = board.current?.clientHeight ?? 0;
        actions.note.move({
            id: note.id,
            x: Math.max(0, Math.min(x, width - NOTE.width)),
            y: Math.max(0, Math.min(y, height - NOTE.height)),
        });
        // called on every move, it runs once: see the handler's options
        actions.board.save();
    }

    function onPointerDown(event: PointerEvent<HTMLButtonElement>) {
        event.currentTarget.setPointerCapture(event.pointerId);
        grip.current = {
            x: event.clientX - note.x,
            y: event.clientY - note.y,
        };
    }

    function onPointerMove(event: PointerEvent) {
        if (!grip.current) return;
        moveTo(event.clientX - grip.current.x, event.clientY - grip.current.y);
    }

    function onKeyDown(event: KeyboardEvent) {
        const arrow = ARROWS[event.key];
        if (!arrow) return;
        event.preventDefault();
        moveTo(note.x + arrow[0] * STEP, note.y + arrow[1] * STEP);
    }

    return (
        <button
            type="button"
            aria-label={note.text}
            data-top={top ? "" : undefined}
            className={styles.note[note.tone]}
            style={{
                width: NOTE.width,
                height: NOTE.height,
                transform: `translate(${note.x}px, ${note.y}px)`,
            }}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={() => {
                grip.current = undefined;
            }}
            onPointerCancel={() => {
                grip.current = undefined;
            }}
            onKeyDown={onKeyDown}
        >
            <span className={styles.text}>{note.text}</span>
            <span className={styles.place}>
                {Math.round(note.x)}, {Math.round(note.y)}
            </span>
        </button>
    );
}

export default function CanvasDrag() {
    const [notes, setNotes] = useState(NOTES);
    const [top, setTop] = useState<string>();
    const [moves, setMoves] = useState(0);
    const [saves, setSaves] = useState(0);
    const board = useRef<HTMLDivElement>(null);

    // true from the first move of a drag until its save settles: waiting counts as executing
    const saving = useTransition(["board.save"]);

    // A sync action: a map lookup and this call, in the caller's stack. No promise, no policy,
    // no transition: the note is where the pointer is before the frame is painted.
    useHandle(
        "note.move",
        ({ id, x, y }) => {
            setNotes((all) =>
                all.map((note) => (note.id === id ? { ...note, x, y } : note)),
            );
            setTop(id);
            setMoves((count) => count + 1);
        },
        { sync: true },
    );

    // The request. `debounce` waits for the dragging to pause; `queue-latest` keeps one save
    // running and at most one waiting, the newest, when the dragging goes on during a save.
    useHandle(
        "board.save",
        async (_payload, { signal }) => {
            setSaves((count) => count + 1);
            // a real handler would send `notes` here: it always sees the latest render
            await sleep(600, signal);
        },
        { debounce: 500, concurrency: "queue-latest" },
    );

    return (
        <div className={styles.root}>
            <header data-testid="card" className={styles.bar}>
                <h1 className={styles.title}>Sticky notes</h1>
                <output
                    aria-label="Board status"
                    data-running={saving ? "" : undefined}
                    className={styles.status}
                >
                    {saving ? "Saving…" : saves > 0 ? "Saved" : "No changes"}
                </output>
                <p className={styles.counters}>
                    Moves{" "}
                    <output aria-label="Moves" className={styles.counter}>
                        {moves}
                    </output>
                    Saves{" "}
                    <output aria-label="Saves" className={styles.counter}>
                        {saves}
                    </output>
                </p>
            </header>
            <section
                ref={board}
                data-testid="card"
                aria-label="Board"
                className={styles.board}
            >
                {notes.map((note) => (
                    <StickyNote
                        key={note.id}
                        note={note}
                        top={note.id === top}
                        board={board}
                    />
                ))}
                <p className={styles.hint}>
                    Drag a note, or focus one and press the arrow keys.
                </p>
            </section>
        </div>
    );
}
