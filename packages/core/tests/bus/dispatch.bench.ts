// The cost of a dispatch against a direct function call (`pnpm bench`). A report, never a gate:
// no number fails it.
import { describe, test } from "vitest";
import { createCommand } from "../../src/bus/bus";
import type { AsyncAction, SyncAction } from "../../src/bus/types";

type BenchActions = {
    color: { change: SyncAction<string>; save: AsyncAction<string> };
};

let sink = "";
void sink;
const handler = (color: string) => {
    sink = color;
};

const { actions, handle } = createCommand<BenchActions>();
handle("color.change", handler, { sync: true });
handle("color.save", handler);

const cases: [name: string, run: () => void][] = [
    ["direct function call", () => handler("#fff")],
    ["sync action through actions", () => actions.color.change("#fff")],
    [
        "async action through actions",
        () => {
            actions.color.save("#fff");
        },
    ],
];

describe("dispatch", () => {
    for (const [name, run] of cases)
        test(name, async ({ bench }) => {
            const { latency } = await bench(name, run).run();
            console.log(
                `| ${name} | ${(latency.p50 * 1e6).toFixed(0)} ns | ${latency.samplesCount} |`,
            );
        });
});
