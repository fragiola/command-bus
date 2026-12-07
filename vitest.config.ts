import { defineConfig } from "vitest/config";

export default defineConfig({
    test: {
        // the packages, the examples apps and the site (the repository's script tests)
        projects: ["packages/*", "examples/*", "site"],
    },
});
