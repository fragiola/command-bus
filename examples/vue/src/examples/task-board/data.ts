/** The columns of the board, left to right. */
export const COLUMNS = [
    { id: "todo", title: "To do" },
    { id: "doing", title: "Doing" },
    { id: "done", title: "Done" },
] as const;

export type ColumnId = (typeof COLUMNS)[number]["id"];

export type Owner = "you" | "sam";

export const OWNERS: Record<Owner, string> = { you: "You", sam: "Sam" };

export interface Task {
    id: string;
    title: string;
    column: ColumnId;
    owner: Owner;
}

/** Whose tasks the board shows. */
export type Filter = "all" | Owner;

export const FILTERS: { id: Filter; label: string }[] = [
    { id: "all", label: "Everyone" },
    { id: "you", label: "Mine" },
    { id: "sam", label: "Sam's" },
];

export const SEED: Task[] = [
    {
        id: "t1",
        title: "Design the command palette",
        column: "todo",
        owner: "you",
    },
    {
        id: "t2",
        title: "Wire the keyboard shortcuts",
        column: "todo",
        owner: "sam",
    },
    {
        id: "t3",
        title: "Sync the board in real time",
        column: "doing",
        owner: "sam",
    },
    {
        id: "t4",
        title: "Write the activity log",
        column: "doing",
        owner: "you",
    },
    { id: "t5", title: "Set up the project", column: "done", owner: "you" },
];

/** The column `step` places away from `column`, when there is one. */
export function neighbour(column: ColumnId, step: 1 | -1) {
    const index = COLUMNS.findIndex(({ id }) => id === column);
    return COLUMNS[index + step];
}
