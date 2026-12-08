import { DestroyRef, inject, signal } from "@angular/core";
import type { ActionPath } from "@fragiola/command-bus-angular";
import { sleep } from "../_kit/sleep";
import { type Actions, actions, command, injectHandle } from "./command";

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
export function injectRecorder() {
    // every drawing command since the canvas was blank: what Undo walks back
    const history = signal<Step[]>([]);
    // the steps recorded between Record and Stop: what Replay plays
    const macro = signal<Step[]>([]);
    const recording = signal(false);
    // the step a replay is on
    const playing = signal<number | undefined>(undefined);
    // true while Undo redraws: those commands are not new history
    let redrawing = false;

    // One listener for the whole bus. It knows no command by name, only the domains that draw.
    inject(DestroyRef).onDestroy(
        command.on(({ type, command: name, payload }) => {
            if (type !== "success" || !DRAWS.test(name) || redrawing) return;
            const step: Step = { command: name, payload };
            history.update((steps) => [...steps, step]);
            if (recording()) macro.update((steps) => [...steps, step]);
        }),
    );

    injectHandle(
        "macro.record",
        () => {
            macro.set([]);
            recording.set(true);
        },
        { sync: true },
    );
    injectHandle("macro.stop", () => recording.set(false), { sync: true });

    // Replaying is dispatching: the canvas cannot tell these commands from the pointer's, and
    // they enter the history as any other, so Undo works on a replayed drawing too.
    injectHandle(
        "macro.replay",
        async (_payload, { signal }) => {
            try {
                actions.canvas.clear();
                for (const [index, step] of macro().entries()) {
                    playing.set(index);
                    // aborts with the signal when the replay is cancelled
                    await sleep(STEP_MS, signal);
                    redo(step);
                }
            } finally {
                playing.set(undefined);
            }
        },
        { concurrency: "drop" },
    );

    // Undo drops the last command and draws the others again, at once.
    injectHandle(
        "history.undo",
        () => {
            const steps = history();
            // nothing to undo, or a replay is drawing: the shortcut can ask at any time
            if (steps.length === 0 || playing() !== undefined) return;
            const last = steps.at(-1);
            const kept = steps.slice(0, -1);

            redrawing = true;
            actions.canvas.clear();
            for (const step of kept) redo(step);
            redrawing = false;

            history.set(kept);
            // a step undone while recording leaves the recording too
            if (recording() && macro().at(-1) === last) {
                macro.update((recorded) => recorded.slice(0, -1));
            }
        },
        { sync: true },
    );

    return {
        history: history.asReadonly(),
        macro: macro.asReadonly(),
        recording: recording.asReadonly(),
        playing: playing.asReadonly(),
    };
}
