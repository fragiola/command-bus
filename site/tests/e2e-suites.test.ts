import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
    changedPaths,
    e2eSuites,
    examplesFrameworks,
    FRAMEWORKS,
    needOf,
} from "../../scripts/e2e-suites.ts";

// CI's `changes` job runs scripts/e2e-suites.ts against the pull request's base.
const EXAMPLES = ["angular", "react", "svelte", "vue"];

describe("the E2E suites a change runs", () => {
    it("knows the four adapter frameworks, each with an examples app", () => {
        expect([...FRAMEWORKS].sort()).toEqual(EXAMPLES);
        expect(examplesFrameworks()).toEqual(EXAMPLES);
    });

    it("runs none for the docs", () => {
        expect(
            e2eSuites(
                [
                    "site/docs/guides/testing.mdx",
                    "AGENTS.md",
                    "README.md",
                    "packages/core/README.md",
                    "examples/vue/src/examples/README.md",
                ],
                EXAMPLES,
            ),
        ).toEqual([]);
    });

    it("runs only an adapter's suite for its package or its examples app", () => {
        expect(
            e2eSuites(
                ["packages/react/src/hooks/create-command-hooks.ts"],
                EXAMPLES,
            ),
        ).toEqual(["react"]);
        expect(
            e2eSuites(
                [
                    "packages/svelte/src/runes/create-command-runes.svelte.ts",
                    "examples/vue/src/examples/counter/index.vue",
                    "site/docs/index.mdx",
                ],
                EXAMPLES,
            ),
        ).toEqual(["svelte", "vue"]);
    });

    it("runs every suite for anything else", () => {
        for (const path of [
            "packages/core/src/bus/bus.ts",
            "examples/shared/e2e/smoke.spec.ts",
            "pnpm-lock.yaml",
            "package.json",
            ".github/workflows/ci.yml",
            "scripts/e2e-suites.ts",
            "site/export.ts",
            "packages/unknown/src/index.ts",
        ]) {
            expect(needOf(path), path).toBe("all");
            expect(e2eSuites(["README.md", path], EXAMPLES)).toEqual(EXAMPLES);
        }
    });

    it("skips an app the repository does not have", () => {
        expect(e2eSuites(["packages/vue/src/index.ts"], ["react"])).toEqual([]);
    });

    it("lists the apps with a Playwright config", () => {
        const dir = mkdtempSync(join(tmpdir(), "e2e-suites-"));
        try {
            for (const name of ["react", "vue", "shared"]) {
                mkdirSync(join(dir, name));
            }
            writeFileSync(join(dir, "react/playwright.config.ts"), "");
            writeFileSync(join(dir, "vue/playwright.config.ts"), "");
            expect(examplesFrameworks(dir)).toEqual(["react", "vue"]);
            expect(examplesFrameworks(join(dir, "missing"))).toEqual([]);
        } finally {
            rmSync(dir, { recursive: true });
        }
    });

    it("reads a diff with both paths of a moved file", () => {
        const dir = mkdtempSync(join(tmpdir(), "e2e-suites-git-"));
        const git = (...args: string[]) =>
            execFileSync(
                "git",
                [
                    "-c",
                    "user.name=test",
                    "-c",
                    "user.email=test@example.com",
                    "-c",
                    "commit.gpgsign=false",
                    ...args,
                ],
                { cwd: dir, encoding: "utf8" },
            );
        try {
            git("init", "-q");
            mkdirSync(join(dir, "packages/core"), { recursive: true });
            writeFileSync(
                join(dir, "packages/core/a.ts"),
                "export const a = 1;\n",
            );
            git("add", "-A");
            git("commit", "-q", "-m", "one");
            mkdirSync(join(dir, "site/docs"), { recursive: true });
            git("mv", "packages/core/a.ts", "site/docs/a.md");
            git("commit", "-q", "-m", "two");
            expect(changedPaths("HEAD^1", dir).sort()).toEqual([
                "packages/core/a.ts",
                "site/docs/a.md",
            ]);
        } finally {
            rmSync(dir, { recursive: true });
        }
    });
});
