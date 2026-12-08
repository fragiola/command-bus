<script lang="ts">
    import { actions } from "./command";
    import { NOTE, type Note, STEP } from "./data";
    import { styles } from "./styles";

    let {
        note,
        top,
        board,
    }: { note: Note; top: boolean; board: HTMLElement | undefined } = $props();

    /** The move of each arrow key, in steps. */
    const ARROWS: Record<string, [x: number, y: number]> = {
        ArrowLeft: [-1, 0],
        ArrowRight: [1, 0],
        ArrowUp: [0, -1],
        ArrowDown: [0, 1],
    };

    // where the pointer holds the note, while it is dragged
    let grip: { x: number; y: number } | undefined;

    /** Both commands of a move: the position now, the save whenever the bus decides. */
    function moveTo(x: number, y: number) {
        const width = board?.clientWidth ?? 0;
        const height = board?.clientHeight ?? 0;
        actions.note.move({
            id: note.id,
            x: Math.max(0, Math.min(x, width - NOTE.width)),
            y: Math.max(0, Math.min(y, height - NOTE.height)),
        });
        // called on every move, it runs once: see the handler's options
        actions.board.save();
    }

    function onPointerDown(
        event: PointerEvent & { currentTarget: HTMLButtonElement },
    ) {
        event.currentTarget.setPointerCapture(event.pointerId);
        grip = { x: event.clientX - note.x, y: event.clientY - note.y };
    }

    function onPointerMove(event: PointerEvent) {
        if (!grip) return;
        moveTo(event.clientX - grip.x, event.clientY - grip.y);
    }

    function release() {
        grip = undefined;
    }

    function onKeyDown(event: KeyboardEvent) {
        const arrow = ARROWS[event.key];
        if (!arrow) return;
        event.preventDefault();
        moveTo(note.x + arrow[0] * STEP, note.y + arrow[1] * STEP);
    }
</script>

<button
    type="button"
    aria-label={note.text}
    data-top={top ? "" : undefined}
    class={styles.note[note.tone]}
    style:width={`${NOTE.width}px`}
    style:height={`${NOTE.height}px`}
    style:transform={`translate(${note.x}px, ${note.y}px)`}
    onpointerdown={onPointerDown}
    onpointermove={onPointerMove}
    onpointerup={release}
    onpointercancel={release}
    onkeydown={onKeyDown}
>
    <span class={styles.text}>{note.text}</span>
    <span class={styles.place}>
        {Math.round(note.x)}, {Math.round(note.y)}
    </span>
</button>
