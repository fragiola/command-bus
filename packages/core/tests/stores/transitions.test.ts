import { describe, expect, it, vi } from "vitest";
import { createCommand } from "../../src/bus/bus";
import { transitionKey } from "../../src/stores/transitions";

describe("transition keys", () => {
    it("serializes a key JSON has no text for to a string", () => {
        // JSON.stringify answers `undefined` (not a string) for these
        expect(transitionKey(undefined)).toBeTypeOf("string");
        expect(transitionKey(() => {})).toBeTypeOf("string");
        expect(transitionKey(Symbol("key"))).toBeTypeOf("string");
    });

    it("tracks a manual transition under such a key", () => {
        const { transitions } = createCommand();
        const listener = vi.fn();

        const serialized = transitions.key(undefined);
        transitions.on(serialized, listener);

        transitions.start(undefined);
        expect(transitions.has(serialized)).toBe(true);
        expect(transitions.isExecuting(undefined)).toBe(true);

        transitions.done(undefined);
        expect(transitions.isExecuting(undefined)).toBe(false);
        expect(listener).toHaveBeenCalledTimes(2);
    });
});
