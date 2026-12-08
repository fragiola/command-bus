import type { ActionPath } from "@fragiola/command-bus-vue";
import { onUnmounted, ref, shallowRef } from "vue";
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
    // Shallow refs: the steps keep the payloads as the bus sent them, never a reactive copy.
    // every drawing command since the canvas was blank: what Undo walks back
    const history = shallowRef<Step[]>([]);
    // the steps recorded between Record and Stop: what Replay plays
    const macro = shallowRef<Step[]>([]);
    const recording = ref(false);
    // the step a replay is on
    const playing = ref<number>();
    // true while Undo redraws: those commands are not new history
    let redrawing = false;

    // One listener for the whole bus. It knows no command by name, only the domains that draw.
    const stop = command.on(({ type, command: name, payload }) => {
        if (type !== "success" || !DRAWS.test(name) || redrawing) return;
        const step: Step = { command: name, payload };
        history.value = [...history.value, step];
        if (recording.value) macro.value = [...macro.value, step];
    });
    onUnmounted(stop);

    useHandle(
        "macro.record",
        () => {
            macro.value = [];
            recording.value = true;
        },
        { sync: true },
    );
    useHandle(
        "macro.stop",
        () => {
            recording.value = false;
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
                for (const [index, step] of macro.value.entries()) {
                    playing.value = index;
                    // aborts with the signal when the replay is cancelled
                    await sleep(STEP_MS, signal);
                    redo(step);
                }
            } finally {
                playing.value = undefined;
            }
        },
        { concurrency: "drop" },
    );

    // Undo drops the last command and draws the others again, at once.
    useHandle(
        "history.undo",
        () => {
            // nothing to undo, or a replay is drawing: the shortcut can ask at any time
            if (history.value.length === 0 || playing.value !== undefined) {
                return;
            }
            const last = history.value.at(-1);
            const kept = history.value.slice(0, -1);

            redrawing = true;
            actions.canvas.clear();
            for (const step of kept) redo(step);
            redrawing = false;

            history.value = kept;
            // a step undone while recording leaves the recording too
            if (recording.value && macro.value.at(-1) === last) {
                macro.value = macro.value.slice(0, -1);
            }
        },
        { sync: true },
    );

    return { history, macro, recording, playing };
}
