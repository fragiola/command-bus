import { untrack } from "svelte";
import { createSubscriber } from "svelte/reactivity";

const read = (value) => (typeof value === "function" ? value() : value);
/** Svelte bindings of one bus. Create them once, next to the bus. */
export function createCommandRunes(command) {
    const { transitions, instances } = command;
    const handle = command.handle;
    /** A `current` that follows a keyed store: it subscribes to its own key only. */
    function follow(key, get, subscribe) {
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
    function useHandle(path, handler, ...config) {
        const options = () => read(config[0]);
        const current = $derived(read(path));
        const instanceId = $derived(options()?.instanceId);
        $effect.pre(() => {
            // instanceId is the part of the options that identifies the registration.
            void instanceId;
            return handle(current, handler, untrack(options));
        });
    }
    /**
     * Whether work tracked under this transition key is executing. A function is read as a
     * getter of the key.
     */
    function useTransition(key) {
        return follow(
            () => transitions.key(read(key)),
            transitions.has,
            transitions.on,
        );
    }
    /** The instances of a domain that currently have handlers registered. */
    function useInstances(domain) {
        return follow(() => read(domain), instances.get, instances.subscribe);
    }
    return { useHandle, useTransition, useInstances };
}
