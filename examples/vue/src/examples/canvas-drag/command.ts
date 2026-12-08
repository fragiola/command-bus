import {
    type AsyncAction,
    createCommand,
    createCommandComposables,
    type SyncAction,
} from "@fragiola/command-bus-vue";

/** One interaction, two commands: what the eye must see now, and what the server can get later. */
export interface Actions {
    note: {
        /** Sync: it runs inside the pointer event, so the note never trails the pointer. */
        move: SyncAction<{ id: string; x: number; y: number }>;
    };
    board: {
        /** Async: a request, sent once the dragging pauses. */
        save: AsyncAction;
    };
}

// One bus for the app, created once, with its composables next to it.
export const command = createCommand<Actions>();
export const actions = command.actions;
export const { useHandle, useTransition } = createCommandComposables(command);
