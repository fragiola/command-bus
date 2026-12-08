import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import type { MenuItem } from "./menu";
import { styles } from "./styles";

/**
 * The command palette: a filter and the menu. It owns no command: choosing an entry runs it, and
 * the entry dispatches.
 */
export function Palette({
    menu,
    onClose,
}: {
    menu: MenuItem[];
    onClose: () => void;
}) {
    const [query, setQuery] = useState("");
    const [active, setActive] = useState(0);
    const input = useRef<HTMLInputElement>(null);

    const wanted = query.trim().toLowerCase();
    const matches = menu.filter(({ label, detail = "" }) =>
        `${label} ${detail}`.toLowerCase().includes(wanted),
    );

    // Focus goes to the filter, and back to where it was when the palette closes.
    useEffect(() => {
        const previous = document.activeElement;
        input.current?.focus();
        return () => {
            if (previous instanceof HTMLElement) previous.focus();
        };
    }, []);

    function run(item: MenuItem | undefined) {
        if (!item || item.disabled) return;
        onClose();
        item.run();
    }

    function onKeyDown(event: KeyboardEvent) {
        const last = matches.length - 1;
        if (event.key === "ArrowDown")
            setActive(active >= last ? 0 : active + 1);
        else if (event.key === "ArrowUp")
            setActive(active <= 0 ? last : active - 1);
        else if (event.key === "Enter") run(matches[active]);
        else if (event.key === "Escape") onClose();
        // Tab stays here: the palette is modal while it is open
        else if (event.key !== "Tab") return;
        event.preventDefault();
    }

    return (
        <div
            className={styles.scrim}
            onPointerDown={(event) => {
                if (event.target === event.currentTarget) onClose();
            }}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-label="Command palette"
                className={styles.palette}
            >
                <input
                    ref={input}
                    role="combobox"
                    aria-label="Search commands"
                    aria-expanded="true"
                    aria-controls="palette-commands"
                    aria-activedescendant={
                        matches[active] && `palette-${matches[active].id}`
                    }
                    autoComplete="off"
                    placeholder="Type a command…"
                    className={styles.paletteInput}
                    value={query}
                    onChange={(event) => {
                        setQuery(event.target.value);
                        setActive(0);
                    }}
                    onKeyDown={onKeyDown}
                />
                <div
                    id="palette-commands"
                    role="listbox"
                    aria-label="Commands"
                    className={styles.paletteList}
                >
                    {matches.map((item, index) => (
                        // biome-ignore lint/a11y/useKeyWithClickEvents: the keyboard stays in the filter, which runs the active option
                        <div
                            key={item.id}
                            id={`palette-${item.id}`}
                            role="option"
                            tabIndex={-1}
                            aria-selected={index === active}
                            aria-disabled={item.disabled}
                            className={styles.paletteItem}
                            onPointerMove={() => setActive(index)}
                            onClick={() => run(item)}
                        >
                            <span className={styles.paletteLabel}>
                                {item.label}
                            </span>
                            <span className={styles.paletteDetail}>
                                {item.detail}
                            </span>
                            {item.shortcut && (
                                <kbd className={styles.key}>
                                    {item.shortcut.hint}
                                </kbd>
                            )}
                        </div>
                    ))}
                    {matches.length === 0 && (
                        <p className={styles.hint}>No command matches.</p>
                    )}
                </div>
            </div>
        </div>
    );
}
