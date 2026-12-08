import { actions, taskKey } from "./command";
import { FILTERS, type Filter, neighbour, type Task } from "./data";

/** A key and the modifier it needs. */
export interface Shortcut {
    key: string;
    shift?: boolean;
    /** how the hint is written */
    hint: string;
}

/** One entry of the app's menu: the palette lists them, the shortcuts run them. */
export interface MenuItem {
    id: string;
    label: string;
    /** its name next to the shortcut, in the list of hints */
    hint: string;
    /** what it applies to */
    detail?: string;
    shortcut?: Shortcut;
    disabled?: boolean;
    run: () => void;
}

/**
 * The commands of the app as a menu, for the selected task and the current filter. Each entry
 * calls `actions`, exactly as the buttons do: the palette and the shortcuts are two more ways in,
 * not two more implementations.
 */
export function buildMenu(
    selected: Task | undefined,
    filter: Filter,
): MenuItem[] {
    const forward = selected && neighbour(selected.column, 1);
    const back = selected && neighbour(selected.column, -1);
    const config = selected && { transition: taskKey(selected.id) };

    return [
        {
            id: "forward",
            label: "Move forward",
            hint: "Forward",
            detail: forward && `${selected.title} → ${forward.title}`,
            shortcut: { key: "ArrowRight", shift: true, hint: "Shift →" },
            disabled: !forward,
            run: () =>
                forward &&
                actions.task.move({ id: selected.id, to: forward.id }, config),
        },
        {
            id: "back",
            label: "Move back",
            hint: "Back",
            detail: back && `${selected.title} → ${back.title}`,
            shortcut: { key: "ArrowLeft", shift: true, hint: "Shift ←" },
            disabled: !back,
            run: () =>
                back &&
                actions.task.move({ id: selected.id, to: back.id }, config),
        },
        {
            id: "remove",
            label: "Remove task",
            hint: "Remove",
            detail: selected?.title,
            shortcut: { key: "Delete", hint: "Del" },
            disabled: !selected,
            run: () =>
                selected && actions.task.remove({ id: selected.id }, config),
        },
        {
            id: "clear",
            label: "Clear done tasks",
            hint: "Clear done",
            shortcut: { key: "c", shift: true, hint: "Shift C" },
            run: () => actions.board.clear(),
        },
        ...FILTERS.map(
            ({ id, label }, index): MenuItem => ({
                id: `filter-${id}`,
                label: `Show tasks: ${label}`,
                hint: label,
                shortcut: { key: String(index + 1), hint: String(index + 1) },
                disabled: filter === id,
                run: () => actions.filter.set(id),
            }),
        ),
    ];
}

/** Whether a key press is this shortcut. */
export function pressed(shortcut: Shortcut, event: KeyboardEvent): boolean {
    return (
        event.key.toLowerCase() === shortcut.key.toLowerCase() &&
        event.shiftKey === Boolean(shortcut.shift)
    );
}
