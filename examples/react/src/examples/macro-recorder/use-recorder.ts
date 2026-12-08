import type { ActionPath } from "@fragiola/command-bus-react";
import { useEffect, useEffectEvent, useRef, useState } from "react";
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
    // every drawing command since the canvas was blank: what Undo walks back
    const [history, setHistory] = useState<Step[]>([]);
    // the steps recorded between Record and Stop: what Replay plays
    const [macro, setMacro] = useState<Step[]>([]);
    const [recording, setRecording] = useState(false);
    // the step a replay is on
    const [playing, setPlaying] = useState<number>();
    // true while Undo redraws: those commands are not new history
    const redrawing = useRef(false);

    const onEvent = useEffectEvent((step: Step) => {
        setHistory((steps) => [...steps, step]);
        if (recording) setMacro((steps) => [...steps, step]);
    });

    // One listener for the whole bus. It knows no command by name, only the domains that draw.
    useEffect(
        () =>
            command.on(({ type, command: name, payload }) => {
                if (type !== "success" || !DRAWS.test(name)) return;
                if (!redrawing.current) onEvent({ command: name, payload });
            }),
        [],
    );

    useHandle(
        "macro.record",
        () => {
            setMacro([]);
            setRecording(true);
        },
        { sync: true },
    );
    useHandle("macro.stop", () => setRecording(false), { sync: true });

    // Replaying is dispatching: the canvas cannot tell these commands from the pointer's, and
    // they enter the history as any other, so Undo works on a replayed drawing too.
    useHandle(
        "macro.replay",
        async (_payload, { signal }) => {
            try {
                actions.canvas.clear();
                for (const [index, step] of macro.entries()) {
                    setPlaying(index);
                    // aborts with the signal when the replay is cancelled
                    await sleep(STEP_MS, signal);
                    redo(step);
                }
            } finally {
                setPlaying(undefined);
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

            redrawing.current = true;
            actions.canvas.clear();
            for (const step of kept) redo(step);
            redrawing.current = false;

            setHistory(kept);
            // a step undone while recording leaves the recording too
            if (recording && macro.at(-1) === last) {
                setMacro((steps) => steps.slice(0, -1));
            }
        },
        { sync: true },
    );

    return { history, macro, recording, playing };
}
