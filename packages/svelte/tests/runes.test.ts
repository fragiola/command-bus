import { render, screen } from "@testing-library/svelte";
import { flushSync, tick } from "svelte";
import { describe, expect, it } from "vitest";
import { setup } from "./bus";
import Counter from "./fixtures/counter.svelte";
import Everything from "./fixtures/everything.svelte";
import List from "./fixtures/list.svelte";
import Order from "./fixtures/order.svelte";
import Panel from "./fixtures/panel.svelte";
import Watcher from "./fixtures/watcher.svelte";

/** Counts the reads of the transitions store, to see who still listens. */
function countReads(bus: ReturnType<typeof setup>) {
    const { transitions } = bus.command;
    const has = transitions.has;
    const reads = { count: 0 };

    transitions.has = (key) => {
        reads.count++;
        return has(key);
    };

    return reads;
}

describe("useHandle", () => {
    it("registers once and always sees the latest state", async () => {
        const bus = setup();
        const events: string[] = [];
        bus.command.on((event) => events.push(event.type));

        render(Counter);

        await bus.command.actions.counter.add(2);
        const result = await bus.command.actions.counter.add(3);
        await tick();

        expect(result).toBe(5);
        expect(screen.getByRole("status").textContent).toBe("5");
        expect(events).not.toContain("replaced");
    });

    it("leaves one handler while mounted and none after unmount", () => {
        const bus = setup();
        const events: string[] = [];
        bus.command.on((event) => events.push(event.type));

        const view = render(Everything);
        expect(bus.command.has("job.run")).toBe(true);
        expect(events).not.toContain("replaced");

        view.unmount();
        expect(bus.command.has("job.run")).toBe(false);
    });

    it("is registered before any onMount of the tree runs", async () => {
        setup();
        const outcomes: unknown[] = [];

        render(Order, { outcomes });
        await tick();

        expect(outcomes).toEqual([1]);
    });

    it("follows the instanceId", async () => {
        const bus = setup();

        const view = render(Panel, { id: "a" });
        expect(bus.command.has("panel.open", { instanceId: "a" })).toBe(true);

        await view.rerender({ id: "b" });
        expect(bus.command.has("panel.open", { instanceId: "a" })).toBe(false);
        expect(bus.command.has("panel.open", { instanceId: "b" })).toBe(true);
    });
});

describe("useTransition", () => {
    it("follows its own key only", async () => {
        const bus = setup();
        let finish = () => {};

        bus.command.handle(
            "job.run",
            () =>
                new Promise<void>((resolve) => {
                    finish = resolve;
                }),
        );

        render(Watcher, { name: "a" });
        const reads = countReads(bus);

        const call = bus.command.actions.job.run(undefined, {
            transition: ["b"],
        });
        flushSync();

        expect(screen.getByTestId("a").textContent).toBe("false");
        expect(reads.count).toBe(0);

        finish();
        await call;

        bus.command.transitions.start(["a"]);
        flushSync();
        expect(screen.getByTestId("a").textContent).toBe("true");

        bus.command.transitions.done(["a"]);
        flushSync();
        expect(screen.getByTestId("a").textContent).toBe("false");
    });

    it("stops listening when the component unmounts", () => {
        const bus = setup();

        const view = render(Watcher, { name: "a" });
        view.unmount();

        const reads = countReads(bus);
        bus.command.transitions.start(["a"]);
        flushSync();

        expect(reads.count).toBe(0);
    });
});

describe("useInstances", () => {
    it("lists the instances of a domain as they come and go", () => {
        const bus = setup();

        render(List);
        expect(screen.getByRole("status").textContent).toBe("");

        const dispose = bus.command.handle("panel.open", () => {}, {
            instanceId: "left",
        });
        bus.command.handle("panel.open", () => {}, { instanceId: "right" });
        flushSync();
        expect(screen.getByRole("status").textContent).toBe("left,right");

        dispose();
        flushSync();
        expect(screen.getByRole("status").textContent).toBe("right");
    });
});
