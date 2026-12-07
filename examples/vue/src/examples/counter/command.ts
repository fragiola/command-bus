import {
    type AsyncAction,
    createCommand,
    createCommandComposables,
} from "@fragiola/command-bus-vue";

/** Every command of the counter: `actions.counter.increment()` is `counter.increment`. */
export interface Actions {
    counter: {
        increment: AsyncAction;
        decrement: AsyncAction;
        reset: AsyncAction;
    };
}

// One bus for the app, created once, with its composables next to it.
export const command = createCommand<Actions>();
export const actions = command.actions;
export const { useHandle, useTransition } = createCommandComposables(command);
