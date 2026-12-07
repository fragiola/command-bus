import {
    type AsyncAction,
    createCommand,
    createCommandRunes,
} from "@fragiola/command-bus-svelte";

export interface Actions {
    search: {
        /** The term in, the matching fruits out. */
        run: AsyncAction<string, string[]>;
    };
}

export const command = createCommand<Actions>();
export const actions = command.actions;
export const { useHandle, useTransition } = createCommandRunes(command);
