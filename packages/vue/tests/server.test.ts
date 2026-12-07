// @vitest-environment node

import { describe, expect, it } from "vitest";
import { createSSRApp, defineComponent, h } from "vue";
import { renderToString } from "vue/server-renderer";
import {
    type AsyncAction,
    createCommand,
    createCommandComposables,
    type ScopedAsyncAction,
} from "../src/index";

type Actions = {
    job: { run: AsyncAction };
    panel: { open: ScopedAsyncAction };
};

describe("a server render", () => {
    it("reads the stores and leaves nothing registered or subscribed", async () => {
        const command = createCommand<Actions>();
        const { useHandle, useTransition, useInstances } =
            createCommandComposables(command);

        command.handle("panel.open", () => {}, { instanceId: "left" });
        command.transitions.start(["job"]);

        let reads = 0;
        const has = command.transitions.has;
        command.transitions.has = (key) => {
            reads++;
            return has(key);
        };

        const html = await renderToString(
            createSSRApp(
                defineComponent(() => {
                    useHandle("job.run", () => {});
                    const executing = useTransition(["job"]);
                    const panels = useInstances("panel");

                    return () =>
                        h(
                            "output",
                            `${executing.value} ${panels.value.map((item) => item.id)}`,
                        );
                }),
            ),
        );

        expect(html).toContain("true left");
        expect(command.has("job.run")).toBe(false);

        const before = reads;
        command.transitions.done(["job"]);
        expect(reads).toBe(before);
    });
});
