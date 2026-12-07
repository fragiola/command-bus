// @vitest-environment node
import { render } from "svelte/server";
import { describe, expect, it } from "vitest";
import { setup } from "./bus";
import Everything from "./fixtures/everything.svelte";

describe("a server render", () => {
    it("reads the stores and leaves nothing registered or subscribed", () => {
        const bus = setup();
        const { command } = bus;

        command.handle("panel.open", () => {}, { instanceId: "left" });
        command.transitions.start(["job"]);

        let reads = 0;
        const has = command.transitions.has;
        command.transitions.has = (key) => {
            reads++;
            return has(key);
        };

        const { body } = render(Everything);

        expect(body).toContain("true left");
        expect(command.has("job.run")).toBe(false);

        const before = reads;
        command.transitions.done(["job"]);
        expect(reads).toBe(before);
    });
});
