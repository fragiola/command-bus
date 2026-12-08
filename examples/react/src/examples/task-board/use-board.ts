import { useRef, useState } from "react";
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
    const [tasks, setTasks] = useState(SEED);
    const [filter, setFilter] = useState<Filter>("all");
    const [selectedId, setSelectedId] = useState(SEED[0]?.id);
    const nextId = useRef(SEED.length + 1);

    // Every change of a task waits its turn in one shared lane, whatever the command: the server
    // receives them one at a time, in the order they were made.
    const saved = { concurrency: "queue", lane: "board" } as const;

    useHandle(
        "task.add",
        async ({ title, owner }, { signal }) => {
            // the signal aborts when the bus stops this call: the request stops with it
            await sleep(REQUEST_MS, signal);
            const id = `t${nextId.current++}`;
            setTasks((all) => [...all, { id, title, column: "todo", owner }]);
        },
        saved,
    );

    useHandle(
        "task.move",
        async ({ id, to }, { signal }) => {
            await sleep(REQUEST_MS, signal);
            setTasks((all) =>
                all.map((task) =>
                    task.id === id ? { ...task, column: to } : task,
                ),
            );
        },
        saved,
    );

    useHandle(
        "task.remove",
        async ({ id }, { signal }) => {
            await sleep(REQUEST_MS, signal);
            setTasks((all) => all.filter((task) => task.id !== id));
        },
        saved,
    );

    // Clearing twice makes no sense: a second call while one runs is dropped.
    useHandle(
        "board.clear",
        async (_payload, { signal }) => {
            await sleep(REQUEST_MS, signal);
            setTasks((all) => all.filter((task) => task.column !== "done"));
        },
        { concurrency: "drop" },
    );

    // Sync actions: they run in the caller's stack, with no promise and no policy.
    useHandle("task.select", (id) => setSelectedId(id), { sync: true });
    useHandle("filter.set", (next) => setFilter(next), { sync: true });

    const selected: Task | undefined = tasks.find(
        (task) => task.id === selectedId,
    );
    return { tasks, filter, selected };
}
