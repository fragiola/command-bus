import { type Concurrency, isAborted } from "@fragiola/command-bus-react";
import { useRef, useState } from "react";
import { sleep } from "../_kit/sleep";
import { actions, useHandle, useTransition } from "./command";
import { styles } from "./styles";

/** What each policy does with a call that arrives while another is running. */
const POLICIES: Record<Concurrency, string> = {
    parallel: "Runs alongside the others.",
    latest: "Aborts what is running, then runs.",
    drop: "Is rejected; the running call goes on.",
    queue: "Waits its turn, one at a time.",
    "queue-latest": "One running, one waiting: the newest.",
    share: "Gets the result of the run in flight.",
};

function PolicyCard({ policy }: { policy: Concurrency }) {
    const [log, setLog] = useState<string[]>([]);
    const calls = useRef(0);
    const write = (line: string) => setLog((lines) => [...lines, line]);

    // the default transition key of a scoped command: [command, instanceId]
    const running = useTransition(["request.run", policy]);

    useHandle(
        "request.run",
        async (call, { signal }) => {
            write(`#${call} started`);
            // the signal aborts when the bus stops this call
            await sleep(700, signal);
            return `run #${call}`;
        },
        { instanceId: policy, concurrency: policy },
    );

    function run() {
        const call = ++calls.current;

        actions.request.run(call, { instanceId: policy }).then(
            (result) => write(`#${call} done: ${result}`),
            (error) => {
                // a call the bus stopped rejects with its reason
                if (!isAborted(error)) throw error;
                write(`#${call} ${error.reason}`);
            },
        );
    }

    return (
        // biome-ignore lint/a11y/useSemanticElements: a labelled group of controls, not a form's fieldset
        <div
            data-testid="card"
            role="group"
            aria-label={policy}
            className={styles.card}
        >
            <h2 className={styles.title}>{policy}</h2>
            <p className={styles.hint}>{POLICIES[policy]}</p>
            <div className={styles.row}>
                <button
                    type="button"
                    aria-label={`Run ${policy}`}
                    className={styles.button}
                    onClick={run}
                >
                    Run
                </button>
                <output
                    aria-label={`${policy} status`}
                    data-running={running ? "" : undefined}
                    className={styles.status}
                >
                    {running ? "Running" : "Idle"}
                </output>
            </div>
            <div role="log" aria-label={`${policy} log`}>
                <ol className={styles.log}>
                    {log.map((line) => (
                        <li key={line}>{line}</li>
                    ))}
                </ol>
            </div>
        </div>
    );
}

export default function ConcurrencyPlayground() {
    return (
        <div className={styles.root}>
            {(Object.keys(POLICIES) as Concurrency[]).map((policy) => (
                <PolicyCard key={policy} policy={policy} />
            ))}
        </div>
    );
}
