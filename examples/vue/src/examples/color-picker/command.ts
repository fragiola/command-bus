import {
    type AsyncAction,
    createCommand,
    createCommandComposables,
    type SyncAction,
} from "@fragiola/command-bus-vue";

export interface Actions {
    color: {
        /** Sync: runs in the caller's stack, for the update that must be instant. */
        preview: SyncAction<number>;
        /** Async: the simulated save, the saved colour out. */
        commit: AsyncAction<number, string>;
    };
}

export const command = createCommand<Actions>();
export const actions = command.actions;
export const { useHandle, useTransition } = createCommandComposables(command);
