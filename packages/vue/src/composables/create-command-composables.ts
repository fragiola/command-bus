import type {
    ActionAt,
    ActionPath,
    Command,
    Dispose,
    HandleArgs,
    HandlerOf,
    Instance,
} from "@fragiola/command-bus";
import {
    getCurrentInstance,
    type MaybeRefOrGetter,
    onBeforeMount,
    type ShallowRef,
    shallowReadonly,
    shallowRef,
    toValue,
    watch,
} from "vue";

type AnyHandler = (payload: unknown, context: unknown) => unknown;

type AnyConfig = { instanceId?: string } | undefined;

type AnyHandle = (
    command: string,
    handler: AnyHandler,
    config?: AnyConfig,
) => Dispose;

/** Each argument as it is, a ref of it or a getter of it. */
type Reactive<TArgs extends unknown[]> = {
    [K in keyof TArgs]: MaybeRefOrGetter<TArgs[K]>;
};

/** Vue bindings of one bus. Create them once, next to the bus. */
export function createCommandComposables<TActions>(command: Command<TActions>) {
    const { transitions, instances } = command;
    const handle = command.handle as unknown as AnyHandle;

    /** A ref that follows a keyed store: it subscribes to its own key only. */
    function follow<T>(
        key: () => string,
        read: (key: string) => T,
        subscribe: (key: string, listener: () => void) => Dispose,
    ): Readonly<ShallowRef<T>> {
        const value = shallowRef<T>(read(key()));

        // Synchronous: the ref is right as soon as the key changes, and a server render stops
        // the watcher (and its subscription) when it ends.
        watch(
            key,
            (current, _previous, onCleanup) => {
                value.value = read(current);
                onCleanup(
                    subscribe(current, () => {
                        value.value = read(current);
                    }),
                );
            },
            { immediate: true, flush: "sync" },
        );

        return shallowReadonly(value);
    }

    /**
     * Registers the handler of a command for the life of the component (or of the current effect
     * scope, outside a component).
     *
     * In a component it registers before the mount, so a `onMounted` anywhere in the tree may
     * dispatch to it, and never during a server render. It is registered once, and again only
     * when the command or the `instanceId` changes: both may be refs or getters. The other
     * options, `meta` included, are read at that moment.
     */
    function useHandle<TPath extends ActionPath<TActions>>(
        path: MaybeRefOrGetter<TPath>,
        handler: HandlerOf<ActionAt<TActions, TPath>>,
        ...config: Reactive<HandleArgs<ActionAt<TActions, TPath>>>
    ): void {
        const options = () => toValue(config[0]) as AnyConfig;

        const register = () =>
            watch(
                () => [toValue(path), options()?.instanceId] as const,
                ([current], _previous, onCleanup) => {
                    onCleanup(
                        handle(current, handler as AnyHandler, options()),
                    );
                },
                { immediate: true, flush: "sync" },
            );

        if (getCurrentInstance()) onBeforeMount(register);
        else register();
    }

    /** Whether work tracked under this transition key is executing. */
    function useTransition(
        key: MaybeRefOrGetter<unknown>,
    ): Readonly<ShallowRef<boolean>> {
        return follow(
            () => transitions.key(toValue(key)),
            transitions.has,
            transitions.on,
        );
    }

    /** The instances of a domain that currently have handlers registered. */
    function useInstances(
        domain: MaybeRefOrGetter<string>,
    ): Readonly<ShallowRef<readonly Instance[]>> {
        return follow(
            () => toValue(domain),
            instances.get,
            instances.subscribe,
        );
    }

    return { useHandle, useTransition, useInstances };
}
