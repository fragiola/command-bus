import type {
    ActionAt,
    ActionPath,
    Command,
    HandleArgs,
    HandlerOf,
    Instance,
} from "@fragiola/command-bus";

/** A value, or a function that reads it from reactive state. */
type MaybeGetter<T> = T | (() => T);
/** Each argument as it is or as a getter of it. */
type Getters<TArgs extends unknown[]> = {
    [K in keyof TArgs]: MaybeGetter<TArgs[K]>;
};
/** Svelte bindings of one bus. Create them once, next to the bus. */
export declare function createCommandRunes<TActions>(
    command: Command<TActions>,
): {
    useHandle: <TPath extends ActionPath<TActions>>(
        path: MaybeGetter<TPath>,
        handler: HandlerOf<ActionAt<TActions, TPath>>,
        ...config: Getters<HandleArgs<ActionAt<TActions, TPath>>>
    ) => void;
    useTransition: (key: unknown) => {
        readonly current: boolean;
    };
    useInstances: (domain: MaybeGetter<string>) => {
        readonly current: readonly Instance[];
    };
};
