<!--
    The command palette: a filter and the menu. It owns no command: choosing an entry runs it, and
    the entry dispatches.
-->
<script lang="ts">
    import type { MenuItem } from "./menu";
    import { styles } from "./styles";

    let { menu, onClose }: { menu: MenuItem[]; onClose: () => void } = $props();

    let query = $state("");
    let active = $state(0);

    const matches = $derived.by(() => {
        const wanted = query.trim().toLowerCase();
        return menu.filter(({ label, detail = "" }) =>
            `${label} ${detail}`.toLowerCase().includes(wanted),
        );
    });

    const current = $derived(matches[active]);

    /** Focus goes to the filter, and back to where it was when the palette closes. */
    function focused(input: HTMLInputElement) {
        const previous = document.activeElement;
        input.focus();
        return () => {
            if (previous instanceof HTMLElement) previous.focus();
        };
    }

    function run(item: MenuItem | undefined) {
        if (!item || item.disabled) return;
        onClose();
        item.run();
    }

    function onKeyDown(event: KeyboardEvent) {
        const last = matches.length - 1;
        if (event.key === "ArrowDown") active = active >= last ? 0 : active + 1;
        else if (event.key === "ArrowUp")
            active = active <= 0 ? last : active - 1;
        else if (event.key === "Enter") run(current);
        else if (event.key === "Escape") onClose();
        // Tab stays here: the palette is modal while it is open
        else if (event.key !== "Tab") return;
        event.preventDefault();
    }
</script>

<!-- svelte-ignore a11y_no_static_element_interactions (a press outside the dialog closes it; the keyboard has Escape) -->
<div
    class={styles.scrim}
    onpointerdown={(event) => {
        if (event.target === event.currentTarget) onClose();
    }}
>
    <div
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        class={styles.palette}
    >
        <input
            {@attach focused}
            role="combobox"
            aria-label="Search commands"
            aria-expanded="true"
            aria-controls="palette-commands"
            aria-activedescendant={current && `palette-${current.id}`}
            autocomplete="off"
            placeholder="Type a command…"
            class={styles.paletteInput}
            bind:value={query}
            oninput={() => {
                active = 0;
            }}
            onkeydown={onKeyDown}
        />
        <div
            id="palette-commands"
            role="listbox"
            aria-label="Commands"
            class={styles.paletteList}
        >
            {#each matches as item, index (item.id)}
                <!-- svelte-ignore a11y_click_events_have_key_events (the keyboard stays in the filter, which runs the active option) -->
                <div
                    id={`palette-${item.id}`}
                    role="option"
                    tabindex="-1"
                    aria-selected={index === active}
                    aria-disabled={item.disabled}
                    class={styles.paletteItem}
                    onpointermove={() => {
                        active = index;
                    }}
                    onclick={() => run(item)}
                >
                    <span class={styles.paletteLabel}>{item.label}</span>
                    <span class={styles.paletteDetail}>{item.detail}</span>
                    {#if item.shortcut}
                        <kbd class={styles.key}>{item.shortcut.hint}</kbd>
                    {/if}
                </div>
            {/each}
            {#if matches.length === 0}
                <p class={styles.hint}>No command matches.</p>
            {/if}
        </div>
    </div>
</div>
