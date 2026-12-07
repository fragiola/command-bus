// From Splitter (fragiola/splitter, examples/angular/vitest.config.ts), same author and licence.
import angular from "@analogjs/vite-plugin-angular";
import { defineConfig } from "vitest/config";
import { examplesTestResolve } from "./vite.shared.ts";

export default defineConfig({
    // the examples' components compile as in the app (tests/render.test.ts mounts them)
    plugins: [angular({ tsconfig: "tsconfig.spec.json" })],
    // the packages from their sources, not their dist, in either environment
    ...examplesTestResolve(),
    test: {
        name: "examples-angular",
        // the contract tests read files; the render test opts into jsdom in its file
        environment: "node",
        include: ["tests/**/*.test.ts"],
        setupFiles: ["tests/setup.ts"],
    },
});
