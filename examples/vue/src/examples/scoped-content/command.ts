import {
    createCommand,
    createCommandComposables,
    type ScopedAsyncAction,
} from "@fragiola/command-bus-vue";

export interface Actions {
    content: {
        /** Scoped: every dispatch names the instance it is for. */
        show: ScopedAsyncAction<string>;
    };
}

export const command = createCommand<Actions>();
export const actions = command.actions;
export const { useHandle, useInstances } = createCommandComposables(command);
