import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import { defineComponent, effectScope, h, nextTick, onMounted, ref } from "vue";
import {
    type AsyncAction,
    createCommand,
    createCommandComposables,
    type ScopedAsyncAction,
} from "../src/index";

type Actions = {
    counter: { add: AsyncAction<number, number> };
    job: { run: AsyncAction };
    panel: { open: ScopedAsyncAction };
};

function setup() {
    const command = createCommand<Actions>();
    return { command, ...createCommandComposables(command) };
}

describe("useHandle", () => {
    it("registers once and always sees the latest state", async () => {
        const { command, useHandle } = setup();
        const events: string[] = [];
        command.on((event) => events.push(event.type));

        const Counter = defineComponent(() => {
            const total = ref(0);

            useHandle("counter.add", (amount) => {
                total.value += amount;
                return total.value;
            });

            return () => h("output", total.value);
        });

        const view = mount(Counter);

        await command.actions.counter.add(2);
        const result = await command.actions.counter.add(3);
        await nextTick();

        expect(result).toBe(5);
        expect(view.text()).toBe("5");
        expect(events).not.toContain("replaced");
    });

    it("leaves one handler while mounted and none after unmount", () => {
        const { command, useHandle } = setup();
        const events: string[] = [];
        command.on((event) => events.push(event.type));

        const Job = defineComponent(() => {
            useHandle("job.run", () => {});
            return () => null;
        });

        const view = mount(Job);
        expect(command.has("job.run")).toBe(true);
        expect(events).not.toContain("replaced");

        view.unmount();
        expect(command.has("job.run")).toBe(false);
    });

    it("is registered before any mounted hook of the tree runs", async () => {
        const { command, useHandle } = setup();
        const outcomes: unknown[] = [];

        const dispatch = () =>
            onMounted(() => {
                command.actions.counter.add(1).then(
                    (value) => outcomes.push(value),
                    (error) => outcomes.push(error.reason),
                );
            });

        // dispatches from its own mounted hook, to a handler a later sibling registers
        const Caller = defineComponent(() => {
            dispatch();
            return () => null;
        });

        const Owner = defineComponent(() => {
            useHandle("counter.add", (amount) => amount);
            return () => null;
        });

        mount(
            defineComponent(() => {
                dispatch();
                return () => [h(Caller), h(Owner)];
            }),
        );
        await nextTick();

        expect(outcomes).toEqual([1, 1]);
    });

    it("follows the instanceId", async () => {
        const { command, useHandle } = setup();

        const Panel = defineComponent({
            props: { id: { type: String, required: true } },
            setup(props) {
                useHandle(
                    "panel.open",
                    () => {},
                    () => ({
                        instanceId: props.id,
                    }),
                );
                return () => null;
            },
        });

        const view = mount(Panel, { props: { id: "a" } });
        expect(command.has("panel.open", { instanceId: "a" })).toBe(true);

        await view.setProps({ id: "b" });
        expect(command.has("panel.open", { instanceId: "a" })).toBe(false);
        expect(command.has("panel.open", { instanceId: "b" })).toBe(true);
    });

    it("lives with the effect scope outside a component", () => {
        const { command, useHandle } = setup();
        const scope = effectScope();

        scope.run(() => useHandle("job.run", () => {}));
        expect(command.has("job.run")).toBe(true);

        scope.stop();
        expect(command.has("job.run")).toBe(false);
    });
});

describe("useTransition", () => {
    it("re-renders only for its own key", async () => {
        const { command, useTransition } = setup();
        const renders = { a: 0, b: 0 };
        let finish = () => {};

        command.handle(
            "job.run",
            () =>
                new Promise<void>((resolve) => {
                    finish = resolve;
                }),
        );

        const Watcher = defineComponent({
            props: { name: { type: String, required: true } },
            setup(props) {
                const executing = useTransition(() => [props.name]);

                return () => {
                    renders[props.name as "a" | "b"]++;
                    return h(
                        "span",
                        { "data-testid": props.name },
                        String(executing.value),
                    );
                };
            },
        });

        const view = mount(
            defineComponent(() => () => [
                h(Watcher, { name: "a" }),
                h(Watcher, { name: "b" }),
            ]),
        );

        const call = command.actions.job.run(undefined, { transition: ["b"] });
        await nextTick();

        expect(view.get('[data-testid="b"]').text()).toBe("true");
        expect(view.get('[data-testid="a"]').text()).toBe("false");

        finish();
        await call;
        await nextTick();

        expect(view.get('[data-testid="b"]').text()).toBe("false");
        expect(renders).toEqual({ a: 1, b: 3 });
    });

    it("stops listening when the component unmounts", () => {
        const { command, useTransition } = setup();
        let reads = 0;
        const has = command.transitions.has;
        command.transitions.has = (key) => {
            reads++;
            return has(key);
        };

        const view = mount(
            defineComponent(() => {
                const executing = useTransition(["job"]);
                return () => String(executing.value);
            }),
        );
        view.unmount();

        const before = reads;
        command.transitions.start(["job"]);
        expect(reads).toBe(before);
    });
});

describe("useInstances", () => {
    it("lists the instances of a domain as they come and go", async () => {
        const { command, useInstances } = setup();

        const view = mount(
            defineComponent(() => {
                const panels = useInstances("panel");
                return () =>
                    h("output", panels.value.map((item) => item.id).join(","));
            }),
        );
        expect(view.text()).toBe("");

        const dispose = command.handle("panel.open", () => {}, {
            instanceId: "left",
        });
        command.handle("panel.open", () => {}, { instanceId: "right" });
        await nextTick();
        expect(view.text()).toBe("left,right");

        dispose();
        await nextTick();
        expect(view.text()).toBe("right");
    });
});
