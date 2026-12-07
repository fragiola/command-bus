import {
    type AsyncAction,
    createCommand,
    createCommandInjectors,
    type SyncAction,
} from "@fragiola/command-bus-angular";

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
export const { injectHandle, injectTransition } =
    createCommandInjectors(command);
