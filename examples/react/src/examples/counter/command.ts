import {
    type AsyncAction,
    createCommand,
    createCommandHooks,
} from "@fragiola/command-bus-react";

/** Every command of the counter: `actions.counter.increment()` is `counter.increment`. */
export interface Actions {
    counter: {
        increment: AsyncAction;
        decrement: AsyncAction;
        reset: AsyncAction;
    };
}

// One bus for the app, created once, with its hooks next to it.
export const command = createCommand<Actions>();
export const actions = command.actions;
export const { useHandle, useTransition } = createCommandHooks(command);
