import type {
    ActionAt,
    ActionPath,
    Command,
    Dispose,
    HandleArgs,
    HandlerOf,
    Instance,
} from "@fragiola/command-bus";
import { untrack } from "svelte";
import { createSubscriber } from "svelte/reactivity";

type AnyHandler = (payload: unknown, context: unknown) => unknown;

type AnyConfig = { instanceId?: string } | undefined;

type AnyHandle = (
    command: string,
    handler: AnyHandler,
    config?: AnyConfig,
) => Dispose;

/** A value, or a function that reads it from reactive state. */
type MaybeGetter<T> = T | (() => T);

/** Each argument as it is or as a getter of it. */
type Getters<TArgs extends unknown[]> = {
    [K in keyof TArgs]: MaybeGetter<TArgs[K]>;
};

const read = <T>(value: MaybeGetter<T>): T =>
    typeof value === "function" ? (value as () => T)() : value;

/** Svelte bindings of one bus. Create them once, next to the bus. */
export function createCommandRunes<TActions>(command: Command<TActions>) {
    const { transitions, instances } = command;
    const handle = command.handle as unknown as AnyHandle;

    /** A `current` that follows a keyed store: it subscribes to its own key only. */
    function follow<T>(
        key: () => string,
        get: (key: string) => T,
        subscribe: (key: string, listener: () => void) => Dispose,
    ): { readonly current: T } {
        const current = $derived(key());
        // Subscribed while an effect (a template, a `$derived` in use) reads `current`, so a
        // server render, which has no effects, never subscribes.
        const track = $derived(
            createSubscriber((update) => subscribe(current, update)),
        );

        return {
            get current() {
                track();
                return get(current);
            },
        };
    }

    /**
     * Registers the handler of a command for the life of the component (or of the current effect
     * root).
     *
     * It registers as the component is created, before any `onMount` or `$effect` of the tree
     * runs, and never during a server render. It is registered once, and again only when the
     * command or the `instanceId` changes: both may be getters. The other options, `meta`
     * included, are read at that moment.
     */
    function useHandle<TPath extends ActionPath<TActions>>(
        path: MaybeGetter<TPath>,
        handler: HandlerOf<ActionAt<TActions, TPath>>,
        ...config: Getters<HandleArgs<ActionAt<TActions, TPath>>>
    ): void {
        const options = () => read(config[0]) as AnyConfig;

        const current = $derived(read(path));
        const instanceId = $derived(options()?.instanceId);

        $effect.pre(() => {
            // instanceId is the part of the options that identifies the registration.
            void instanceId;

            return handle(current, handler as AnyHandler, untrack(options));
        });
    }

    /**
     * Whether work tracked under this transition key is executing. A function is read as a
     * getter of the key.
     */
    function useTransition(key: unknown): { readonly current: boolean } {
        return follow(
            () => transitions.key(read(key)),
            transitions.has,
            transitions.on,
        );
    }

    /** The instances of a domain that currently have handlers registered. */
    function useInstances(domain: MaybeGetter<string>): {
        readonly current: readonly Instance[];
    } {
        return follow(() => read(domain), instances.get, instances.subscribe);
    }

    return { useHandle, useTransition, useInstances };
}
