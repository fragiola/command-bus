import { computed, signal } from "@angular/core";
import { sleep } from "../_kit/sleep";
import { injectHandle } from "./command";
import { type Filter, SEED, type Task } from "./data";

/** How long the fake server takes to save a change. */
const REQUEST_MS = 450;

/**
 * The board's handle: it owns the state and registers the handler of every command. Nothing else
 * in the app changes a task. Called in an injection context, it lives as long as its component.
 */
export function injectBoard() {
    const tasks = signal(SEED);
    const filter = signal<Filter>("all");
    const selectedId = signal(SEED[0]?.id);
    let nextId = SEED.length + 1;

    // Every change of a task waits its turn in one shared lane, whatever the command: the server
    // receives them one at a time, in the order they were made.
    const saved = { concurrency: "queue", lane: "board" } as const;

    injectHandle(
        "task.add",
        async ({ title, owner }, { signal }) => {
            // the signal aborts when the bus stops this call: the request stops with it
            await sleep(REQUEST_MS, signal);
            const id = `t${nextId++}`;
            tasks.update((all) => [
                ...all,
                { id, title, column: "todo", owner },
            ]);
        },
        saved,
    );

    injectHandle(
        "task.move",
        async ({ id, to }, { signal }) => {
            await sleep(REQUEST_MS, signal);
            tasks.update((all) =>
                all.map((task) =>
                    task.id === id ? { ...task, column: to } : task,
                ),
            );
        },
        saved,
    );

    injectHandle(
        "task.remove",
        async ({ id }, { signal }) => {
            await sleep(REQUEST_MS, signal);
            tasks.update((all) => all.filter((task) => task.id !== id));
        },
        saved,
    );

    // Clearing twice makes no sense: a second call while one runs is dropped.
    injectHandle(
        "board.clear",
        async (_payload, { signal }) => {
            await sleep(REQUEST_MS, signal);
            tasks.update((all) => all.filter((task) => task.column !== "done"));
        },
        { concurrency: "drop" },
    );

    // Sync actions: they run in the caller's stack, with no promise and no policy.
    injectHandle("task.select", (id) => selectedId.set(id), { sync: true });
    injectHandle("filter.set", (next) => filter.set(next), { sync: true });

    const selected = computed<Task | undefined>(() =>
        tasks().find((task) => task.id === selectedId()),
    );

    return {
        tasks: tasks.asReadonly(),
        filter: filter.asReadonly(),
        selected,
    };
}
