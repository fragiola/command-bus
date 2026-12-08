import { type MaybeRefOrGetter, onMounted, onUnmounted, toValue } from "vue";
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
    menu: MaybeRefOrGetter<MenuItem[]>,
    options: { paused: MaybeRefOrGetter<boolean>; onPalette: () => void },
) {
    function onKeyDown(event: KeyboardEvent) {
        if (event.ctrlKey || event.metaKey) {
            if (event.key.toLowerCase() !== "k") return;
            event.preventDefault();
            options.onPalette();
            return;
        }
        if (toValue(options.paused) || event.altKey || typing(event.target)) {
            return;
        }

        // the menu as it is now: the selected task and the filter of this key press
        const item = toValue(menu).find(
            ({ shortcut, disabled }) =>
                shortcut && !disabled && pressed(shortcut, event),
        );
        if (!item) return;
        event.preventDefault();
        item.run();
    }

    onMounted(() => window.addEventListener("keydown", onKeyDown));
    onUnmounted(() => window.removeEventListener("keydown", onKeyDown));
}
