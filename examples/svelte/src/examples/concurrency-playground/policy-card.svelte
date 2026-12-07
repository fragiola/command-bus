<script lang="ts">
    import { type Concurrency, isAborted } from "@fragiola/command-bus-svelte";
    import { sleep } from "../_kit/sleep";
    import { actions, useHandle, useTransition } from "./command";
    import { styles } from "./styles";

    let { policy, hint }: { policy: Concurrency; hint: string } = $props();

    let log = $state<string[]>([]);
    let calls = 0;

    function write(line: string) {
        log.push(line);
    }

    // the default transition key of a scoped command: [command, instanceId]
    const running = useTransition(() => ["request.run", policy]);

    useHandle(
        "request.run",
        async (call, { signal }) => {
            write(`#${call} started`);
            // the signal aborts when the bus stops this call
            await sleep(700, signal);
            return `run #${call}`;
        },
        () => ({ instanceId: policy, concurrency: policy }),
    );

    function run() {
        const call = ++calls;

        actions.request.run(call, { instanceId: policy }).then(
            (result) => write(`#${call} done: ${result}`),
            (error) => {
                // a call the bus stopped rejects with its reason
                if (!isAborted(error)) throw error;
                write(`#${call} ${error.reason}`);
            },
        );
    }
</script>

<div data-testid="card" role="group" aria-label={policy} class={styles.card}>
    <h2 class={styles.title}>{policy}</h2>
    <p class={styles.hint}>{hint}</p>
    <div class={styles.row}>
        <button
            type="button"
            aria-label={`Run ${policy}`}
            class={styles.button}
            onclick={run}
        >
            Run
        </button>
        <output
            aria-label={`${policy} status`}
            data-running={running.current ? "" : undefined}
            class={styles.status}
        >
            {running.current ? "Running" : "Idle"}
        </output>
    </div>
    <div role="log" aria-label={`${policy} log`}>
        <ol class={styles.log}>
            {#each log as line (line)}
                <li>{line}</li>
            {/each}
        </ol>
    </div>
</div>
