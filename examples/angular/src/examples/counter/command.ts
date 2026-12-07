import {
    type AsyncAction,
    createCommand,
    createCommandInjectors,
} from "@fragiola/command-bus-angular";

/** Every command of the counter: `actions.counter.increment()` is `counter.increment`. */
export interface Actions {
    counter: {
        increment: AsyncAction;
        decrement: AsyncAction;
        reset: AsyncAction;
    };
}

// One bus for the app, created once, with its injection functions next to it.
export const command = createCommand<Actions>();
export const actions = command.actions;
export const { injectHandle, injectTransition } =
    createCommandInjectors(command);
