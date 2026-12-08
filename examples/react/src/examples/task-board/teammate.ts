import { command, taskKey } from "./command";
import type { ColumnId, Task } from "./data";

/** What the server would push when a teammate changes the board: a name and its data. */
export type RemoteMessage =
    | { type: "task.created"; title: string }
    | { type: "task.moved"; id: string; to: ColumnId };

/**
 * A message from outside has no call site, only a name: that is what `command.dispatch` is for.
 * Each name is mapped to its command explicitly (never dispatch whatever name arrives), and from
 * there it is the same command a button sends: same types, same queue, same activity log.
 */
export function receive(message: RemoteMessage) {
    switch (message.type) {
        case "task.created":
            command.dispatch("task.add", {
                title: message.title,
                owner: "sam",
            });
            break;
        case "task.moved":
            command.dispatch(
                "task.move",
                { id: message.id, to: message.to },
                { transition: taskKey(message.id) },
            );
            break;
    }
}

const TITLES = [
    "Review the pull request",
    "Update the changelog",
    "Reply to the design feedback",
];

/**
 * A stand-in for the socket: what Sam does on turn `turn`. Sam starts a task, creates one, then
 * finishes one, and round again.
 */
export function nextMessage(tasks: Task[], turn: number): RemoteMessage {
    const created: RemoteMessage = {
        type: "task.created",
        title: TITLES[Math.floor(turn / 3) % TITLES.length] ?? "",
    };
    const mine = tasks.filter((task) => task.owner === "sam");
    const todo = mine.find((task) => task.column === "todo");
    const doing = mine.find((task) => task.column === "doing");

    if (turn % 3 === 0 && todo) {
        return { type: "task.moved", id: todo.id, to: "doing" };
    }
    if (turn % 3 === 2 && doing) {
        return { type: "task.moved", id: doing.id, to: "done" };
    }
    return created;
}
