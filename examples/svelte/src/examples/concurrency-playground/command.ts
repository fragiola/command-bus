import {
    createCommand,
    createCommandRunes,
    type ScopedAsyncAction,
} from "@fragiola/command-bus-svelte";

export interface Actions {
    request: {
        /** A simulated request: the call number in, what ran out. One instance per policy. */
        run: ScopedAsyncAction<number, string>;
    };
}

export const command = createCommand<Actions>();
export const actions = command.actions;
export const { useHandle, useTransition } = createCommandRunes(command);
