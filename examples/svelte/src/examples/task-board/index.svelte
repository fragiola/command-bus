<script lang="ts">
    import Activity from "./activity.svelte";
    import Column from "./column.svelte";
    import { COLUMNS } from "./data";
    import Filters from "./filters.svelte";
    import { buildMenu, pressed } from "./menu";
    import NewTask from "./new-task.svelte";
    import Palette from "./palette.svelte";
    import { styles } from "./styles";
    import { nextMessage, receive } from "./teammate";
    import { useBoard } from "./use-board.svelte.ts";

    // The handlers and the state live in the board's handle; from here on, the app only reads
    // and dispatches.
    const board = useBoard();
    let paletteOpen = $state(false);
    let turn = 0;

    // One menu for the palette and the shortcuts (ways in 2 and 3).
    const menu = $derived(buildMenu(board.selected, board.filter));

    const shown = $derived(
        board.tasks.filter(
            (task) => board.filter === "all" || task.owner === board.filter,
        ),
    );

    /** Whether the key press is text being typed, which no shortcut may take. */
    function typing(target: EventTarget | null): boolean {
        return (
            target instanceof HTMLInputElement ||
            target instanceof HTMLTextAreaElement
        );
    }

    /**
     * The keyboard as a way in: Ctrl or Cmd + K toggles the palette, and every other shortcut
     * runs its entry of the menu, which dispatches the command.
     */
    function onKeyDown(event: KeyboardEvent) {
        if (event.ctrlKey || event.metaKey) {
            if (event.key.toLowerCase() !== "k") return;
            event.preventDefault();
            paletteOpen = !paletteOpen;
            return;
        }
        if (paletteOpen || event.altKey || typing(event.target)) return;

        const item = menu.find(
            ({ shortcut, disabled }) =>
                shortcut && !disabled && pressed(shortcut, event),
        );
        if (!item) return;
        event.preventDefault();
        item.run();
    }
</script>

<svelte:window onkeydown={onKeyDown} />

<div class={styles.root}>
    <header class={styles.header}>
        <h1 class={styles.heading}>Sprint board</h1>
        <Filters filter={board.filter} />
        <button
            type="button"
            class={styles.quiet}
            onclick={() => {
                paletteOpen = true;
            }}
        >
            Commands <kbd class={styles.key}>Ctrl K</kbd>
        </button>
        <!-- Way in 4: a message that arrives with a name, dispatched by name. -->
        <button
            type="button"
            class={styles.teammate}
            onclick={() => receive(nextMessage(board.tasks, turn++))}
        >
            Teammate
        </button>
    </header>

    <div class={styles.body}>
        <div class={styles.board}>
            <NewTask />
            <div class={styles.columns}>
                {#each COLUMNS as { id, title } (id)}
                    <Column
                        {id}
                        {title}
                        tasks={shown.filter((task) => task.column === id)}
                        selected={board.selected}
                    />
                {/each}
            </div>
        </div>
        <Activity />
    </div>

    <ul aria-label="Shortcuts" class={styles.shortcuts}>
        {#each menu as { id, hint, shortcut } (id)}
            {#if shortcut}
                <li class={styles.shortcut}>
                    <kbd class={styles.key}>{shortcut.hint}</kbd>
                    {hint}
                </li>
            {/if}
        {/each}
    </ul>

    {#if paletteOpen}
        <Palette
            {menu}
            onClose={() => {
                paletteOpen = false;
            }}
        />
    {/if}
</div>
