import {
    type AsyncAction,
    createCommand,
    createCommandComposables,
} from "@fragiola/command-bus-vue";

export interface Actions {
    search: {
        /** The term in, the matching fruits out. */
        run: AsyncAction<string, string[]>;
    };
}

export const command = createCommand<Actions>();
export const actions = command.actions;
export const { useHandle, useTransition } = createCommandComposables(command);
