import {
    assertInInjectionContext,
    computed,
    DestroyRef,
    effect,
    inject,
    PLATFORM_ID,
    type Signal,
    signal,
    untracked,
} from "@angular/core";
import type {
    ActionAt,
    ActionPath,
    Command,
    Dispose,
    HandleArgs,
    HandlerOf,
    Instance,
} from "@fragiola/command-bus";

type AnyHandler = (payload: unknown, context: unknown) => unknown;

type AnyConfig = { instanceId?: string } | undefined;

type AnyHandle = (
    command: string,
    handler: AnyHandler,
    config?: AnyConfig,
) => Dispose;

/** A value, or a function that reads it from signals (a signal is one). */
type MaybeGetter<T> = T | (() => T);

/** Each argument as it is or as a getter of it. */
type Getters<TArgs extends unknown[]> = {
    [K in keyof TArgs]: MaybeGetter<TArgs[K]>;
};

const isGetter = (value: unknown): value is () => unknown =>
    typeof value === "function";

const read = <T>(value: MaybeGetter<T>): T =>
    isGetter(value) ? (value() as T) : value;

/** Nothing registers or subscribes during a server render. */
const inBrowser = () => inject(PLATFORM_ID) === "browser";

/** Angular bindings of one bus. Create them once, next to the bus. */
export function createCommandInjectors<TActions>(command: Command<TActions>) {
    const { transitions, instances } = command;
    const handle = command.handle as unknown as AnyHandle;

    /** A signal that follows a keyed store: it subscribes to its own key only. */
    function follow<T>(
        source: unknown,
        key: () => string,
        get: (key: string) => T,
        subscribe: (key: string, listener: () => void) => Dispose,
    ): Signal<T> {
        const version = signal(0);
        const changed = () => version.update((count) => count + 1);

        const current = computed(key);
        const value = computed(() => {
            version();
            return get(current());
        });

        if (!inBrowser()) return value;

        if (isGetter(source))
            effect((onCleanup) => {
                onCleanup(subscribe(current(), changed));
                // what changed between the first read and this subscription
                untracked(changed);
            });
        else
            inject(DestroyRef).onDestroy(
                subscribe(untracked(current), changed),
            );

        return value;
    }

    /**
     * Registers the handler of a command for the life of the component, directive or service that
     * calls it (an injection context).
     *
     * With plain arguments it registers at once. The command and the options may also be signals
     * or getters (an `instanceId` from an input): the handler then registers in the first change
     * detection of its component, once its inputs are set and before any `afterNextRender` or
     * `ngAfterViewInit` of the tree, and again only when the command or the `instanceId` changes.
     * The other options, `meta` included, are read at that moment. Nothing registers during a
     * server render.
     */
    function injectHandle<TPath extends ActionPath<TActions>>(
        path: MaybeGetter<TPath>,
        handler: HandlerOf<ActionAt<TActions, TPath>>,
        ...config: Getters<HandleArgs<ActionAt<TActions, TPath>>>
    ): void {
        assertInInjectionContext(injectHandle);
        if (!inBrowser()) return;

        const options = () => read(config[0]) as AnyConfig;
        const register = () =>
            handle(read(path), handler as AnyHandler, untracked(options));

        if (!isGetter(path) && !isGetter(config[0])) {
            inject(DestroyRef).onDestroy(register());
            return;
        }

        const current = computed(() => read(path));
        const instanceId = computed(() => options()?.instanceId);

        effect((onCleanup) => {
            // instanceId is the part of the options that identifies the registration.
            current();
            instanceId();

            onCleanup(untracked(register));
        });
    }

    /**
     * Whether work tracked under this transition key is executing. A function (a signal) is read
     * as a getter of the key.
     */
    function injectTransition(key: unknown): Signal<boolean> {
        assertInInjectionContext(injectTransition);

        return follow(
            key,
            () => transitions.key(read(key)),
            transitions.has,
            transitions.on,
        );
    }

    /** The instances of a domain that currently have handlers registered. */
    function injectInstances(
        domain: MaybeGetter<string>,
    ): Signal<readonly Instance[]> {
        assertInInjectionContext(injectInstances);

        return follow(
            domain,
            () => read(domain),
            instances.get,
            instances.subscribe,
        );
    }

    return { injectHandle, injectTransition, injectInstances };
}
