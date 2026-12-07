import {
    type AsyncAction,
    type Command,
    createCommand,
    createCommandRunes,
    type ScopedAsyncAction,
} from "../src/index";

export type Actions = {
    counter: { add: AsyncAction<number, number> };
    job: { run: AsyncAction };
    panel: { open: ScopedAsyncAction };
};

/** What a fixture needs: the bus and its runes. */
export type Bus = { command: Command<Actions> } & ReturnType<
    typeof createCommandRunes<Actions>
>;

let current: Bus | undefined;

/** A new bus, which the fixtures mounted after it read with `bus()`. */
export function setup(): Bus {
    const command = createCommand<Actions>();
    current = { command, ...createCommandRunes(command) };
    return current;
}

/** The bus of the running test: an app imports its runes from a module the same way. */
export function bus(): Bus {
    if (!current) throw new Error("setup() first");
    return current;
}
