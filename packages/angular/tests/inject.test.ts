import {
    afterNextRender,
    ChangeDetectionStrategy,
    Component,
    Injectable,
    input,
    PLATFORM_ID,
    signal,
} from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { describe, expect, it } from "vitest";
import { bus, mount, settle, setup } from "./bus";

const text = (selector: string) =>
    document.querySelector(selector)?.textContent?.trim();

describe("injectHandle", () => {
    it("registers once and always sees the latest state", async () => {
        const { command } = setup();
        const events: string[] = [];
        command.on((event) => events.push(event.type));

        @Component({
            selector: "test-counter",
            template: "<output>{{ total() }}</output>",
            changeDetection: ChangeDetectionStrategy.OnPush,
        })
        class Counter {
            readonly total = signal(0);

            constructor() {
                bus().injectHandle("counter.add", (amount) => {
                    this.total.update((total) => total + amount);
                    return this.total();
                });
            }
        }

        const fixture = await mount(Counter);
        document.body.append(fixture.nativeElement);

        await command.actions.counter.add(2);
        const result = await command.actions.counter.add(3);
        await settle();

        expect(result).toBe(5);
        expect(text("output")).toBe("5");
        expect(events).not.toContain("replaced");
    });

    it("leaves one handler while rendered and none after destroy", async () => {
        const { command } = setup();

        @Component({ selector: "test-job", template: "" })
        class Job {
            constructor() {
                bus().injectHandle("job.run", () => {});
            }
        }

        const fixture = await mount(Job);
        expect(command.has("job.run")).toBe(true);

        fixture.destroy();
        expect(command.has("job.run")).toBe(false);
    });

    it("is registered before any afterNextRender of the tree runs", async () => {
        const { command } = setup();
        const outcomes: unknown[] = [];

        // dispatches after its first render, to a handler a later sibling registers
        @Component({ selector: "test-caller", template: "" })
        class Caller {
            constructor() {
                afterNextRender(() => {
                    command.actions.counter.add(1).then(
                        (value) => outcomes.push(value),
                        (error) => outcomes.push(error.reason),
                    );
                });
            }
        }

        @Component({ selector: "test-owner", template: "" })
        class Owner {
            readonly id = input("a");

            constructor() {
                // a reactive option: registered in this component's first change detection
                bus().injectHandle(
                    "counter.add",
                    (amount) => amount,
                    () => ({
                        meta: { label: this.id() },
                    }),
                );
            }
        }

        @Component({
            selector: "test-order",
            imports: [Caller, Owner],
            template: "<test-caller /><test-owner />",
        })
        class Order {}

        await mount(Order);

        expect(outcomes).toEqual([1]);
    });

    it("follows the instanceId of a required input", async () => {
        const { command } = setup();

        @Component({ selector: "test-panel", template: "" })
        class Panel {
            readonly id = input.required<string>();

            constructor() {
                bus().injectHandle(
                    "panel.open",
                    () => {},
                    () => ({
                        instanceId: this.id(),
                    }),
                );
            }
        }

        @Component({
            selector: "test-host",
            imports: [Panel],
            template: `<test-panel [id]="id()" />`,
        })
        class Host {
            readonly id = signal("a");
        }

        const fixture = await mount(Host);
        expect(command.has("panel.open", { instanceId: "a" })).toBe(true);

        fixture.componentInstance.id.set("b");
        await settle();
        expect(command.has("panel.open", { instanceId: "a" })).toBe(false);
        expect(command.has("panel.open", { instanceId: "b" })).toBe(true);

        fixture.destroy();
        expect(command.has("panel.open", { instanceId: "b" })).toBe(false);
    });

    it("registers at once in a service", () => {
        const { command } = setup();

        @Injectable({ providedIn: "root" })
        class Jobs {
            constructor() {
                bus().injectHandle("job.run", () => {});
            }
        }

        TestBed.inject(Jobs);
        expect(command.has("job.run")).toBe(true);

        TestBed.resetTestingModule();
        expect(command.has("job.run")).toBe(false);
    });
});

describe("injectTransition", () => {
    it("follows its own key only", async () => {
        const { command } = setup();
        let finish = () => {};
        let reads = 0;

        command.handle(
            "job.run",
            () =>
                new Promise<void>((resolve) => {
                    finish = resolve;
                }),
        );

        @Component({
            selector: "test-watcher",
            template: `<span [attr.data-testid]="name()">{{ executing() }}</span>`,
            changeDetection: ChangeDetectionStrategy.OnPush,
        })
        class Watcher {
            readonly name = input.required<string>();
            readonly executing = bus().injectTransition(() => [this.name()]);
        }

        @Component({
            selector: "test-watchers",
            imports: [Watcher],
            template: `<test-watcher name="a" /><test-watcher name="b" />`,
        })
        class Watchers {}

        const has = command.transitions.has;
        command.transitions.has = (key) => {
            reads++;
            return has(key);
        };

        const fixture = await mount(Watchers);
        document.body.append(fixture.nativeElement);
        reads = 0;

        const call = command.actions.job.run(undefined, { transition: ["b"] });
        await settle();

        expect(text('[data-testid="b"]')).toBe("true");
        expect(text('[data-testid="a"]')).toBe("false");
        // only the watcher of "b" read the store again
        expect(reads).toBe(1);

        finish();
        await call;
        await settle();
        expect(text('[data-testid="b"]')).toBe("false");

        fixture.destroy();
        const before = reads;
        command.transitions.start(["b"]);
        await settle();
        expect(reads).toBe(before);
    });

    it("follows a plain key from a service", () => {
        const { command } = setup();

        @Injectable({ providedIn: "root" })
        class Jobs {
            readonly executing = bus().injectTransition(["job"]);
        }

        const jobs = TestBed.inject(Jobs);
        expect(jobs.executing()).toBe(false);

        command.transitions.start(["job"]);
        expect(jobs.executing()).toBe(true);

        command.transitions.done(["job"]);
        expect(jobs.executing()).toBe(false);
    });
});

describe("injectInstances", () => {
    it("lists the instances of a domain as they come and go", async () => {
        const { command } = setup();

        @Component({
            selector: "test-list",
            template: "<output>{{ ids() }}</output>",
            changeDetection: ChangeDetectionStrategy.OnPush,
        })
        class List {
            readonly panels = bus().injectInstances("panel");
            ids() {
                return this.panels()
                    .map((item) => item.id)
                    .join(",");
            }
        }

        const fixture = await mount(List);
        document.body.append(fixture.nativeElement);
        expect(text("output")).toBe("");

        const dispose = command.handle("panel.open", () => {}, {
            instanceId: "left",
        });
        command.handle("panel.open", () => {}, { instanceId: "right" });
        await settle();
        expect(text("output")).toBe("left,right");

        dispose();
        await settle();
        expect(text("output")).toBe("right");
    });
});

describe("a server render", () => {
    it("reads the stores and leaves nothing registered or subscribed", async () => {
        const { command } = setup();
        TestBed.overrideProvider(PLATFORM_ID, { useValue: "server" });

        command.handle("panel.open", () => {}, { instanceId: "left" });
        command.transitions.start(["job"]);

        @Component({
            selector: "test-everything",
            template:
                "<output>{{ executing() }} {{ panels()[0]?.id }}</output>",
        })
        class Everything {
            readonly executing = bus().injectTransition(["job"]);
            readonly panels = bus().injectInstances("panel");

            constructor() {
                bus().injectHandle("job.run", () => {});
            }
        }

        let reads = 0;
        const has = command.transitions.has;
        command.transitions.has = (key) => {
            reads++;
            return has(key);
        };

        const fixture = await mount(Everything);
        document.body.append(fixture.nativeElement);

        expect(text("output")).toBe("true left");
        expect(command.has("job.run")).toBe(false);

        reads = 0;
        command.transitions.done(["job"]);
        await settle();
        expect(reads).toBe(0);
    });
});
