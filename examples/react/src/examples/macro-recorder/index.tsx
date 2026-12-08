import { type KeyboardEvent, useEffect, useRef } from "react";
import { actions, command, useTransition } from "./command";
import {
    INK_NAMES,
    INKS,
    type Ink,
    type Pixels,
    position,
    SIZE,
    type Tool,
} from "./data";
import { styles } from "./styles";
import { useCanvas } from "./use-canvas";
import { type Step, useRecorder } from "./use-recorder";

/** The move of each arrow key, in cells. */
const ARROWS: Record<string, number> = {
    ArrowLeft: -1,
    ArrowRight: 1,
    ArrowUp: -SIZE,
    ArrowDown: SIZE,
};

function Canvas({ pixels, tool }: { pixels: Pixels; tool: Tool }) {
    const grid = useRef<HTMLDivElement>(null);

    /** The brush on one pixel: a command, unless the pixel already is what it would become. */
    function apply(cell: number) {
        if (tool === "eraser") {
            if (pixels[cell]) actions.pixel.erase({ cell });
        } else if (pixels[cell] !== tool) {
            actions.pixel.paint({ cell, ink: tool });
        }
    }

    /** The arrow keys walk the pixels; Enter and Space press the one in focus. */
    function onKeyDown(event: KeyboardEvent) {
        const step = ARROWS[event.key];
        const from = Number((event.target as HTMLElement).dataset.cell);
        if (step === undefined || Number.isNaN(from)) return;
        event.preventDefault();
        const to = grid.current?.children[from + step];
        if (to instanceof HTMLElement) to.focus();
    }

    return (
        // biome-ignore lint/a11y/useSemanticElements: a labelled group of buttons, not a form's fieldset
        <div
            ref={grid}
            role="group"
            aria-label="Canvas"
            className={styles.grid}
            onKeyDown={onKeyDown}
        >
            {pixels.map((ink, cell) => (
                <button
                    // biome-ignore lint/suspicious/noArrayIndexKey: a pixel is its place on the canvas
                    key={cell}
                    type="button"
                    data-cell={cell}
                    // one tab stop for the canvas: the arrow keys do the rest
                    tabIndex={cell === 0 ? 0 : -1}
                    aria-label={`Pixel ${position(cell)}: ${ink ? INK_NAMES[ink] : "empty"}`}
                    className={styles.pixel(ink)}
                    onPointerDown={(event) => {
                        // a touch would keep the pointer on this pixel: let the stroke go on
                        event.currentTarget.releasePointerCapture(
                            event.pointerId,
                        );
                        apply(cell);
                    }}
                    onPointerEnter={(event) => {
                        if (event.buttons === 1) apply(cell);
                    }}
                    onClick={() => apply(cell)}
                />
            ))}
        </div>
    );
}

function Brushes({ tool }: { tool: Tool }) {
    const ink: Ink = tool === "eraser" ? "ink" : tool;

    return (
        <div className={styles.toolbar}>
            <div
                role="radiogroup"
                aria-label="Brush"
                className={styles.brushes}
            >
                {INKS.map((name) => (
                    // biome-ignore lint/a11y/useSemanticElements: a swatch, not a form's radio input
                    <button
                        key={name}
                        type="button"
                        role="radio"
                        aria-checked={tool === name}
                        aria-label={INK_NAMES[name]}
                        className={styles.swatch(name)}
                        onClick={() => actions.brush.pick(name)}
                    />
                ))}
                {/* biome-ignore lint/a11y/useSemanticElements: a tool button, not a form's radio input */}
                <button
                    type="button"
                    role="radio"
                    aria-checked={tool === "eraser"}
                    className={styles.eraser}
                    onClick={() => actions.brush.pick("eraser")}
                >
                    Eraser
                </button>
            </div>
            <button
                type="button"
                className={styles.quiet}
                onClick={() => actions.canvas.fill({ ink })}
            >
                Fill
            </button>
            <button
                type="button"
                className={styles.quiet}
                onClick={() => actions.canvas.clear()}
            >
                Clear
            </button>
        </div>
    );
}

/** A step on one line: what was done, and to which pixel or with which ink. */
function detailOf({ payload }: Step): string {
    const { cell, ink } = (payload ?? {}) as { cell?: number; ink?: Ink };
    return [cell !== undefined && position(cell), ink && INK_NAMES[ink]]
        .filter(Boolean)
        .join(" · ");
}

export default function MacroRecorder() {
    // Two handles: one draws, the other records what was drawn. They share nothing but the bus.
    const { pixels, tool } = useCanvas();
    const { history, macro, recording, playing } = useRecorder();
    const replaying = useTransition(["macro.replay"]);

    // Ctrl or Cmd + Z: the keyboard sends the command the button sends.
    useEffect(() => {
        const onKeyDown = (event: globalThis.KeyboardEvent) => {
            if (!(event.ctrlKey || event.metaKey) || event.key !== "z") return;
            event.preventDefault();
            actions.history.undo();
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, []);

    // The list follows the recording as it grows, and the replay as it plays.
    const steps = useRef<HTMLOListElement>(null);
    const shown = playing ?? macro.length - 1;
    useEffect(() => {
        steps.current?.children[shown]?.scrollIntoView({ block: "nearest" });
    }, [shown]);

    const painted = pixels.filter(Boolean).length;
    const status = recording ? "Recording" : replaying ? "Replaying" : "Idle";

    return (
        <div className={styles.root}>
            <section data-testid="card" className={styles.card}>
                <Brushes tool={tool} />
                <Canvas pixels={pixels} tool={tool} />
                <p className={styles.hint}>
                    <output aria-label="Painted pixels">{painted}</output>{" "}
                    painted · click or drag to draw
                </p>
            </section>

            <section data-testid="card" className={styles.macro}>
                <header className={styles.header}>
                    <h2 className={styles.title}>Macro</h2>
                    <output
                        aria-label="Recorder status"
                        data-status={status}
                        className={styles.status}
                    >
                        {status}
                    </output>
                </header>
                <div className={styles.row}>
                    {recording ? (
                        <button
                            type="button"
                            className={styles.stop}
                            onClick={() => actions.macro.stop()}
                        >
                            Stop
                        </button>
                    ) : (
                        <button
                            type="button"
                            className={styles.record}
                            disabled={replaying}
                            onClick={() => actions.macro.record()}
                        >
                            Record
                        </button>
                    )}
                    {replaying ? (
                        <button
                            type="button"
                            className={styles.quiet}
                            onClick={() => command.cancel("macro.replay")}
                        >
                            Stop replay
                        </button>
                    ) : (
                        <button
                            type="button"
                            className={styles.button}
                            disabled={recording || macro.length === 0}
                            onClick={() => actions.macro.replay()}
                        >
                            Replay
                        </button>
                    )}
                    <button
                        type="button"
                        className={styles.quiet}
                        disabled={replaying || history.length === 0}
                        onClick={() => actions.history.undo()}
                    >
                        Undo
                    </button>
                </div>
                <ol
                    ref={steps}
                    aria-label="Recorded steps"
                    className={styles.steps}
                >
                    {macro.map((step, index) => (
                        <li
                            // biome-ignore lint/suspicious/noArrayIndexKey: a recording only grows or loses its last step
                            key={index}
                            aria-current={
                                playing === index ? "step" : undefined
                            }
                            className={styles.step}
                        >
                            <span className={styles.stepNumber}>
                                {index + 1}
                            </span>
                            <span className={styles.stepName}>
                                {step.command}
                            </span>
                            <span className={styles.stepDetail}>
                                {detailOf(step)}
                            </span>
                        </li>
                    ))}
                </ol>
                {macro.length === 0 && (
                    <p className={styles.hint}>
                        Press Record, draw, press Stop: Replay draws it again.
                    </p>
                )}
            </section>
        </div>
    );
}
