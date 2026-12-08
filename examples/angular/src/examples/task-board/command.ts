import {
    type AsyncAction,
    createCommand,
    createCommandInjectors,
    type SyncAction,
} from "@fragiola/command-bus-angular";
import type { ColumnId, Filter, Owner } from "./data";

/**
 * Everything the board can do, and the only way to do it. A button, the command palette, a
 * keyboard shortcut and a message from a teammate all call these: none of them knows who handles
 * a command, and the handlers do not know who called.
 */
export interface Actions {
    task: {
        add: AsyncAction<{ title: string; owner: Owner }>;
        move: AsyncAction<{ id: string; to: ColumnId }>;
        remove: AsyncAction<{ id: string }>;
        /** Instant, nothing to save: a sync action. */
        select: SyncAction<string>;
    };
    filter: {
        set: SyncAction<Filter>;
    };
    board: {
        /** Removes the tasks that are done. */
        clear: AsyncAction;
    };
}

// One bus for the app, created once, with its injection functions next to it.
export const command = createCommand<Actions>();
export const actions = command.actions;
export const { injectHandle, injectTransition } =
    createCommandInjectors(command);

/**
 * The transition key of one task. A call dispatched with `{ transition: taskKey(id) }` is tracked
 * under it, so `injectTransition(taskKey(id))` answers "is this task being saved?", whatever the
 * command and whoever sent it.
 */
export const taskKey = (id: string) => ["task", id];
