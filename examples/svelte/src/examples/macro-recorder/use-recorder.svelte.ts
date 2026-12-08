import type { ActionPath } from "@fragiola/command-bus-svelte";
import { sleep } from "../_kit/sleep";
import { type Actions, actions, command, useHandle } from "./command";

/** A command that ran: its name and its payload, as `command.on` reported them. */
export interface Step {
    command: string;
    payload: unknown;
}

/** The commands that change the drawing: what the history and a recording are made of. */
const DRAWS = /^(pixel|canvas)\./;

/** The pause between two steps of a replay. */
const STEP_MS = 120;

/**
 * Dispatches a recorded step again, by name. The one cast of the example: an event names its
 * command with a string and types its payload as unknown, and both came out of this bus, so they
 * go back in as they are.
 */
function redo(step: Step) {
    command.dispatch(
        step.command as ActionPath<Actions>,
        step.payload as never,
    );
}

/**
 * History and macros, written in the app over two things the bus gives: `command.on` to see every
 * command, `command.dispatch` to send one by name. The bus itself keeps no history.
 */
export function useRecorder() {
    // Raw state: the steps are kept as the bus reported them, and replaced, never changed.
    // every drawing command since the canvas was blank: what Undo walks back
    let history = $state.raw<Step[]>([]);
    // the steps recorded between Record and Stop: what Replay plays
    let macro = $state.raw<Step[]>([]);
    let recording = $state(false);
    // the step a replay is on
    let playing = $state<number>();
    // true while Undo redraws: those commands are not new history
    let redrawing = false;

    // One listener for the whole bus, from the mount to the unmount. It knows no command by
    // name, only the domains that draw.
    $effect(() =>
        command.on(({ type, command: name, payload }) => {
            if (type !== "success" || !DRAWS.test(name) || redrawing) return;
            const step: Step = { command: name, payload };
            history = [...history, step];
            if (recording) macro = [...macro, step];
        }),
    );

    useHandle(
        "macro.record",
        () => {
            macro = [];
            recording = true;
        },
        { sync: true },
    );
    useHandle(
        "macro.stop",
        () => {
            recording = false;
        },
        { sync: true },
    );

    // Replaying is dispatching: the canvas cannot tell these commands from the pointer's, and
    // they enter the history as any other, so Undo works on a replayed drawing too.
    useHandle(
        "macro.replay",
        async (_payload, { signal }) => {
            try {
                actions.canvas.clear();
                for (const [index, step] of macro.entries()) {
                    playing = index;
                    // aborts with the signal when the replay is cancelled
                    await sleep(STEP_MS, signal);
                    redo(step);
                }
            } finally {
                playing = undefined;
            }
        },
        { concurrency: "drop" },
    );

    // Undo drops the last command and draws the others again, at once.
    useHandle(
        "history.undo",
        () => {
            // nothing to undo, or a replay is drawing: the shortcut can ask at any time
            if (history.length === 0 || playing !== undefined) return;
            const last = history.at(-1);
            const kept = history.slice(0, -1);

            redrawing = true;
            actions.canvas.clear();
            for (const step of kept) redo(step);
            redrawing = false;

            history = kept;
            // a step undone while recording leaves the recording too
            if (recording && macro.at(-1) === last) macro = macro.slice(0, -1);
        },
        { sync: true },
    );

    // read through getters: the state stays reactive where it is used
    return {
        get history() {
            return history;
        },
        get macro() {
            return macro;
        },
        get recording() {
            return recording;
        },
        get playing() {
            return playing;
        },
    };
}
