import { sleep } from "../_kit/sleep";
import { useHandle } from "./command";
import { type Filter, SEED, type Task } from "./data";

/** How long the fake server takes to save a change. */
const REQUEST_MS = 450;

/**
 * The board's handle: it owns the state and registers the handler of every command. Nothing else
 * in the app changes a task.
 */
export function useBoard() {
    const tasks = $state<Task[]>(SEED.map((task) => ({ ...task })));
    let filter = $state<Filter>("all");
    let selectedId = $state(SEED[0]?.id);
    let nextId = SEED.length + 1;

    // Every change of a task waits its turn in one shared lane, whatever the command: the server
    // receives them one at a time, in the order they were made.
    const saved = { concurrency: "queue", lane: "board" } as const;

    useHandle(
        "task.add",
        async ({ title, owner }, { signal }) => {
            // the signal aborts when the bus stops this call: the request stops with it
            await sleep(REQUEST_MS, signal);
            tasks.push({ id: `t${nextId++}`, title, column: "todo", owner });
        },
        saved,
    );

    useHandle(
        "task.move",
        async ({ id, to }, { signal }) => {
            await sleep(REQUEST_MS, signal);
            const task = tasks.find((task) => task.id === id);
            if (task) task.column = to;
        },
        saved,
    );

    useHandle(
        "task.remove",
        async ({ id }, { signal }) => {
            await sleep(REQUEST_MS, signal);
            const index = tasks.findIndex((task) => task.id === id);
            if (index !== -1) tasks.splice(index, 1);
        },
        saved,
    );

    // Clearing twice makes no sense: a second call while one runs is dropped.
    useHandle(
        "board.clear",
        async (_payload, { signal }) => {
            await sleep(REQUEST_MS, signal);
            const kept = tasks.filter((task) => task.column !== "done");
            tasks.splice(0, tasks.length, ...kept);
        },
        { concurrency: "drop" },
    );

    // Sync actions: they run in the caller's stack, with no promise and no policy.
    useHandle(
        "task.select",
        (id) => {
            selectedId = id;
        },
        { sync: true },
    );
    useHandle(
        "filter.set",
        (next) => {
            filter = next;
        },
        { sync: true },
    );

    const selected = $derived(tasks.find((task) => task.id === selectedId));

    // read through getters: the state stays reactive where it is used
    return {
        get tasks() {
            return tasks;
        },
        get filter() {
            return filter;
        },
        get selected() {
            return selected;
        },
    };
}
