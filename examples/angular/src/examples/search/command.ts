import {
    type AsyncAction,
    createCommand,
    createCommandInjectors,
} from "@fragiola/command-bus-angular";

export interface Actions {
    search: {
        /** The term in, the matching fruits out. */
        run: AsyncAction<string, string[]>;
    };
}

export const command = createCommand<Actions>();
export const actions = command.actions;
export const { injectHandle, injectTransition } =
    createCommandInjectors(command);
