import { defineProject } from "vitest/config";

export default defineProject({
    test: {
        name: "core",
        // Node: the bus must load and run without a DOM.
        environment: "node",
        include: ["tests/**/*.test.ts"],
        benchmark: { include: ["tests/**/*.bench.ts"] },
    },
});
