import {
    ChangeDetectionStrategy,
    Component,
    input,
    signal,
} from "@angular/core";
import { type Concurrency, isAborted } from "@fragiola/command-bus-angular";
import { sleep } from "../_kit/sleep";
import { actions, injectHandle, injectTransition } from "./command";
import { POLICIES } from "./policies";
import { styles } from "./styles";

@Component({
    selector: "example-policy-card",
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: { class: "contents" },
    template: `
        <div data-testid="card" role="group" [attr.aria-label]="policy()" [class]="styles.card">
            <h2 [class]="styles.title">{{ policy() }}</h2>
            <p [class]="styles.hint">{{ policies[policy()] }}</p>
            <div [class]="styles.row">
                <button
                    type="button"
                    [attr.aria-label]="'Run ' + policy()"
                    [class]="styles.button"
                    (click)="run()"
                >
                    Run
                </button>
                <output
                    [attr.aria-label]="policy() + ' status'"
                    [attr.data-running]="running() ? '' : null"
                    [class]="styles.status"
                >{{ running() ? "Running" : "Idle" }}</output>
            </div>
            <div role="log" [attr.aria-label]="policy() + ' log'">
                <ol [class]="styles.log">
                    @for (line of log(); track line) {
                        <li>{{ line }}</li>
                    }
                </ol>
            </div>
        </div>
    `,
})
export class PolicyCard {
    readonly policy = input.required<Concurrency>();
    protected readonly styles = styles;
    protected readonly policies = POLICIES;
    protected readonly log = signal<string[]>([]);
    private calls = 0;

    // the default transition key of a scoped command: [command, instanceId]
    protected readonly running = injectTransition(() => [
        "request.run",
        this.policy(),
    ]);

    constructor() {
        // the options come from an input: a getter, read once the input is set
        injectHandle(
            "request.run",
            async (call, { signal }) => {
                this.write(`#${call} started`);
                // the signal aborts when the bus stops this call
                await sleep(700, signal);
                return `run #${call}`;
            },
            () => ({ instanceId: this.policy(), concurrency: this.policy() }),
        );
    }

    protected run(): void {
        const call = ++this.calls;

        actions.request.run(call, { instanceId: this.policy() }).then(
            (result) => this.write(`#${call} done: ${result}`),
            (error) => {
                // a call the bus stopped rejects with its reason
                if (!isAborted(error)) throw error;
                this.write(`#${call} ${error.reason}`);
            },
        );
    }

    private write(line: string): void {
        this.log.update((lines) => [...lines, line]);
    }
}
