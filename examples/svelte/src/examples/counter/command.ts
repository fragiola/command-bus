import {
    type AsyncAction,
    createCommand,
    createCommandRunes,
} from "@fragiola/command-bus-svelte";

/** Every command of the counter: `actions.counter.increment()` is `counter.increment`. */
export interface Actions {
    counter: {
        increment: AsyncAction;
        decrement: AsyncAction;
        reset: AsyncAction;
    };
}

// One bus for the app, created once, with its runes next to it.
export const command = createCommand<Actions>();
export const actions = command.actions;
export const { useHandle, useTransition } = createCommandRunes(command);
