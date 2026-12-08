import { useEffect, useEffectEvent } from "react";
import { type MenuItem, pressed } from "./menu";

/** Whether the key press is text being typed, which no shortcut may take. */
function typing(target: EventTarget | null): boolean {
    return (
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement
    );
}

/**
 * The keyboard as a way in: Ctrl or Cmd + K toggles the palette, and every other shortcut runs its
 * entry of the menu, which dispatches the command.
 */
export function useShortcuts(
    menu: MenuItem[],
    options: { paused: boolean; onPalette: () => void },
) {
    const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
        if (event.ctrlKey || event.metaKey) {
            if (event.key.toLowerCase() !== "k") return;
            event.preventDefault();
            options.onPalette();
            return;
        }
        if (options.paused || event.altKey || typing(event.target)) return;

        const item = menu.find(
            ({ shortcut, disabled }) =>
                shortcut && !disabled && pressed(shortcut, event),
        );
        if (!item) return;
        event.preventDefault();
        item.run();
    });

    useEffect(() => {
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, []);
}
