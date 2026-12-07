import { useState } from "react";
import { sleep } from "../_kit/sleep";
import { actions, useHandle, useTransition } from "./command";
import { styles } from "./styles";

/** The buttons only dispatch: they know the commands, not who handles them. */
function Controls() {
    // true from the moment a reset is accepted until it settles
    const resetting = useTransition(["counter.reset"]);

    return (
        <div className={styles.row}>
            <button
                type="button"
                className={styles.button}
                onClick={() => actions.counter.decrement()}
            >
                Decrement
            </button>
            <button
                type="button"
                className={styles.button}
                onClick={() => actions.counter.increment()}
            >
                Increment
            </button>
            <button
                type="button"
                className={styles.quiet}
                disabled={resetting}
                aria-busy={resetting}
                onClick={() => actions.counter.reset()}
            >
                Reset
            </button>
        </div>
    );
}

export default function Counter() {
    const [count, setCount] = useState(0);

    // The handlers own the state. Each registers once and always sees the latest render.
    useHandle("counter.increment", () => setCount(count + 1));
    useHandle("counter.decrement", () => setCount(count - 1));

    // A slow command: a second Reset while one runs is dropped, not queued.
    useHandle(
        "counter.reset",
        async (_payload, { signal }) => {
            await sleep(600, signal);
            setCount(0);
        },
        { concurrency: "drop" },
    );

    return (
        <div className={styles.root}>
            <section data-testid="card" className={styles.card}>
                <h2 className={styles.title}>Counter</h2>
                <output aria-label="Count" className={styles.count}>
                    {count}
                </output>
                <Controls />
            </section>
        </div>
    );
}
