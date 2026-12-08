<script lang="ts">
    import { sleep } from "../_kit/sleep";
    import { useHandle, useTransition } from "./command";
    import { NOTES } from "./data";
    import StickyNote from "./sticky-note.svelte";
    import { styles } from "./styles";

    const notes = $state(NOTES.map((note) => ({ ...note })));
    let top = $state<string>();
    let moves = $state(0);
    let saves = $state(0);
    let board = $state<HTMLElement>();

    // true from the first move of a drag until its save settles: waiting counts as executing
    const saving = useTransition(["board.save"]);

    // A sync action: a map lookup and this call, in the caller's stack. No promise, no policy,
    // no transition: the note is where the pointer is before the frame is painted.
    useHandle(
        "note.move",
        ({ id, x, y }) => {
            const note = notes.find((note) => note.id === id);
            if (note) Object.assign(note, { x, y });
            top = id;
            moves += 1;
        },
        { sync: true },
    );

    // The request. `debounce` waits for the dragging to pause; `queue-latest` keeps one save
    // running and at most one waiting, the newest, when the dragging goes on during a save.
    useHandle(
        "board.save",
        async (_payload, { signal }) => {
            saves += 1;
            // a real handler would send `notes` here: it always reads the latest state
            await sleep(600, signal);
        },
        { debounce: 500, concurrency: "queue-latest" },
    );
</script>

<div class={styles.root}>
    <header data-testid="card" class={styles.bar}>
        <h1 class={styles.title}>Sticky notes</h1>
        <output
            aria-label="Board status"
            data-running={saving.current ? "" : undefined}
            class={styles.status}
        >
            {saving.current ? "Saving…" : saves > 0 ? "Saved" : "No changes"}
        </output>
        <p class={styles.counters}>
            Moves
            <output aria-label="Moves" class={styles.counter}>{moves}</output>
            Saves
            <output aria-label="Saves" class={styles.counter}>{saves}</output>
        </p>
    </header>
    <section
        bind:this={board}
        data-testid="card"
        aria-label="Board"
        class={styles.board}
    >
        {#each notes as note (note.id)}
            <StickyNote {note} top={note.id === top} {board} />
        {/each}
        <p class={styles.hint}>
            Drag a note, or focus one and press the arrow keys.
        </p>
    </section>
</div>
