import { type FormEvent, useRef, useState } from "react";
import { Activity } from "./activity";
import { actions, taskKey, useTransition } from "./command";
import {
    COLUMNS,
    type ColumnId,
    FILTERS,
    type Filter,
    neighbour,
    OWNERS,
    type Task,
} from "./data";
import { buildMenu } from "./menu";
import { Palette } from "./palette";
import { styles } from "./styles";
import { nextMessage, receive } from "./teammate";
import { useBoard } from "./use-board";
import { useShortcuts } from "./use-shortcuts";

function TaskCard({ task, selected }: { task: Task; selected: boolean }) {
    // true while any call tracked under this task's key is waiting or running
    const saving = useTransition(taskKey(task.id));
    const config = { transition: taskKey(task.id) };
    const back = neighbour(task.column, -1);
    const forward = neighbour(task.column, 1);

    return (
        <li
            aria-busy={saving}
            data-selected={selected ? "" : undefined}
            className={styles.task}
        >
            <button
                type="button"
                aria-pressed={selected}
                className={styles.taskTitle}
                onClick={() => actions.task.select(task.id)}
            >
                {task.title}
            </button>
            <div className={styles.taskFooter}>
                <span className={styles.owner[task.owner]}>
                    {OWNERS[task.owner]}
                </span>
                {saving && <span className={styles.saving}>Saving…</span>}
                <span className={styles.taskActions}>
                    <button
                        type="button"
                        aria-label={`Move ${task.title} back`}
                        className={styles.icon}
                        disabled={!back}
                        onClick={() =>
                            back &&
                            actions.task.move(
                                { id: task.id, to: back.id },
                                config,
                            )
                        }
                    >
                        ←
                    </button>
                    <button
                        type="button"
                        aria-label={`Move ${task.title} forward`}
                        className={styles.icon}
                        disabled={!forward}
                        onClick={() =>
                            forward &&
                            actions.task.move(
                                { id: task.id, to: forward.id },
                                config,
                            )
                        }
                    >
                        →
                    </button>
                    <button
                        type="button"
                        aria-label={`Remove ${task.title}`}
                        className={styles.icon}
                        onClick={() =>
                            actions.task.remove({ id: task.id }, config)
                        }
                    >
                        ×
                    </button>
                </span>
            </div>
        </li>
    );
}

function ClearDone() {
    const clearing = useTransition(["board.clear"]);

    return (
        <button
            type="button"
            aria-label="Clear done tasks"
            aria-busy={clearing}
            className={styles.quiet}
            onClick={() => actions.board.clear()}
        >
            Clear
        </button>
    );
}

function Column({
    id,
    title,
    tasks,
    selected,
}: {
    id: ColumnId;
    title: string;
    tasks: Task[];
    selected: Task | undefined;
}) {
    return (
        <section data-testid="card" className={styles.column}>
            <header className={styles.panelHeader}>
                <h2 className={styles.title}>{title}</h2>
                <span className={styles.count}>{tasks.length}</span>
                {id === "done" && <ClearDone />}
            </header>
            <ul aria-label={title} className={styles.tasks}>
                {tasks.map((task) => (
                    <TaskCard
                        key={task.id}
                        task={task}
                        selected={task.id === selected?.id}
                    />
                ))}
            </ul>
        </section>
    );
}

function NewTask() {
    const [title, setTitle] = useState("");
    const adding = useTransition(["task.add"]);

    function submit(event: FormEvent) {
        event.preventDefault();
        if (!title.trim()) return;
        actions.task.add({ title: title.trim(), owner: "you" });
        setTitle("");
    }

    return (
        <form className={styles.newTask} onSubmit={submit}>
            <input
                aria-label="New task"
                placeholder="Add a task…"
                autoComplete="off"
                className={styles.input}
                value={title}
                onChange={(event) => setTitle(event.target.value)}
            />
            <button type="submit" aria-busy={adding} className={styles.button}>
                Add task
            </button>
        </form>
    );
}

function Filters({ filter }: { filter: Filter }) {
    return (
        // biome-ignore lint/a11y/useSemanticElements: a labelled group of buttons, not a form's fieldset
        <div role="group" aria-label="Show tasks" className={styles.filters}>
            {FILTERS.map(({ id, label }) => (
                <button
                    key={id}
                    type="button"
                    aria-pressed={filter === id}
                    className={styles.filter}
                    onClick={() => actions.filter.set(id)}
                >
                    {label}
                </button>
            ))}
        </div>
    );
}

export default function TaskBoard() {
    // The handlers and the state live in the board's handle; from here on, the app only reads
    // and dispatches.
    const { tasks, filter, selected } = useBoard();
    const [paletteOpen, setPaletteOpen] = useState(false);
    const turn = useRef(0);

    // One menu for the palette and the shortcuts (ways in 2 and 3).
    const menu = buildMenu(selected, filter);
    useShortcuts(menu, {
        paused: paletteOpen,
        onPalette: () => setPaletteOpen((open) => !open),
    });

    const shown = tasks.filter(
        (task) => filter === "all" || task.owner === filter,
    );

    return (
        <div className={styles.root}>
            <header className={styles.header}>
                <h1 className={styles.heading}>Sprint board</h1>
                <Filters filter={filter} />
                <button
                    type="button"
                    className={styles.quiet}
                    onClick={() => setPaletteOpen(true)}
                >
                    Commands <kbd className={styles.key}>Ctrl K</kbd>
                </button>
                {/* Way in 4: a message that arrives with a name, dispatched by name. */}
                <button
                    type="button"
                    className={styles.teammate}
                    onClick={() => receive(nextMessage(tasks, turn.current++))}
                >
                    Teammate
                </button>
            </header>

            <div className={styles.body}>
                <div className={styles.board}>
                    <NewTask />
                    <div className={styles.columns}>
                        {COLUMNS.map(({ id, title }) => (
                            <Column
                                key={id}
                                id={id}
                                title={title}
                                tasks={shown.filter(
                                    (task) => task.column === id,
                                )}
                                selected={selected}
                            />
                        ))}
                    </div>
                </div>
                <Activity />
            </div>

            <ul aria-label="Shortcuts" className={styles.shortcuts}>
                {menu.map(
                    ({ id, hint, shortcut }) =>
                        shortcut && (
                            <li key={id} className={styles.shortcut}>
                                <kbd className={styles.key}>
                                    {shortcut.hint}
                                </kbd>
                                {hint}
                            </li>
                        ),
                )}
            </ul>

            {paletteOpen && (
                <Palette menu={menu} onClose={() => setPaletteOpen(false)} />
            )}
        </div>
    );
}
