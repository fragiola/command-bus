import {
    type AsyncAction,
    createCommand,
    createCommandHooks,
} from "@fragiola/command-bus-react";

export interface Actions {
    search: {
        /** The term in, the matching fruits out. */
        run: AsyncAction<string, string[]>;
    };
}

export const command = createCommand<Actions>();
export const actions = command.actions;
export const { useHandle, useTransition } = createCommandHooks(command);
