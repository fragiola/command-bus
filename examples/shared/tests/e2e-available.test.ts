// From Splitter (fragiola/splitter, examples/shared/tests/e2e-available.test.ts), same author and licence.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
    COMPLETE_FRAMEWORKS,
    caseSkipReason,
    embedBase,
    frameworkOf,
    PENDING,
    pendingCase,
    skipOrFail,
    skipReason,
} from "../e2e/available.ts";
import { listMetaSlugs } from "../scripts/examples-lib.ts";
import type { Framework } from "../src/framework.ts";

// The shared e2e suite runs against every framework's embed; a spec that opens an example the
// framework does not have is skipped with this reason, unless the framework ships every example
// (e2e/helpers.ts).
describe("the e2e suite's framework", () => {
    it("comes from EXAMPLES_FRAMEWORK, and a missing or unknown one throws", () => {
        expect(frameworkOf("vue")).toBe("vue");
        expect(() => frameworkOf(undefined)).toThrow(/EXAMPLES_FRAMEWORK/);
        expect(() => frameworkOf("solid")).toThrow(
            /react, vue, svelte, angular/,
        );
    });

    it("mounts each framework's embed under its own base", () => {
        expect(embedBase("react")).toBe("/command-bus/embed/react/");
        expect(embedBase("angular")).toBe("/command-bus/embed/angular/");
    });
});

describe("a spec's examples", () => {
    const available = ["counter", "concurrency-playground"];

    it("run when the framework has every one", () => {
        expect(skipReason("vue", available, ["counter"])).toBeUndefined();
        expect(skipReason("vue", available, [])).toBeUndefined();
    });

    it("skip, naming the missing ones, when it lacks some", () => {
        expect(
            skipReason("vue", available, [
                "concurrency-playground",
                "toolbox",
                "keyboard",
            ]),
        ).toBe("vue has no toolbox, keyboard example");
    });
});

describe("a complete framework", () => {
    const available = ["counter"];

    it("is every framework today: React, Vue, Svelte and Angular", () => {
        expect([...COMPLETE_FRAMEWORKS]).toEqual([
            "react",
            "vue",
            "svelte",
            "angular",
        ]);
    });

    it("fails a spec whose example it lacks, instead of skipping it", () => {
        expect(() =>
            skipOrFail("react", available, ["concurrency-playground"]),
        ).toThrow(
            /react has no concurrency-playground example, but every react example is required/,
        );
        expect(skipOrFail("react", available, ["counter"])).toBeUndefined();
        expect(() =>
            skipOrFail("vue", available, ["concurrency-playground"]),
        ).toThrow(/every vue example is required/);
        expect(() =>
            skipOrFail("svelte", available, ["concurrency-playground"]),
        ).toThrow(/every svelte example is required/);
        expect(() =>
            skipOrFail("angular", available, ["concurrency-playground"]),
        ).toThrow(/every angular example is required/);
    });

    it("skips a spec in a framework still being written", () => {
        // no framework is incomplete today: a framework of a later adapter Epic, before its app
        // has every example
        const writing = "solid" as Framework;
        expect(skipOrFail(writing, available, ["concurrency-playground"])).toBe(
            "solid has no concurrency-playground example",
        );
    });
});

describe("what is pending in a complete framework", () => {
    const available = ["counter"];

    it("skips a pending example instead of failing", () => {
        expect(
            skipOrFail(
                "vue",
                available,
                ["concurrency-playground"],
                ["concurrency-playground"],
            ),
        ).toBe("vue has no concurrency-playground example yet (PENDING)");
        expect(() =>
            skipOrFail(
                "vue",
                available,
                ["concurrency-playground", "x"],
                ["x"],
            ),
        ).toThrow(/every vue example is required/);
    });

    it("skips a pending case of a spec, and runs every other", () => {
        const pending = [pendingCase("search", "paste")];
        expect(caseSkipReason("svelte", "search", "paste", pending)).toBe(
            "svelte has no search#paste yet (PENDING)",
        );
        expect(
            caseSkipReason("svelte", "search", "other", pending),
        ).toBeUndefined();
    });

    it("is nothing in React, where every example is written first", () => {
        expect(PENDING.react).toEqual([]);
    });

    it("names only examples that exist", () => {
        const slugs = new Set(listMetaSlugs());
        for (const [framework, entries] of Object.entries(PENDING)) {
            for (const entry of entries) {
                const slug = entry.split("#")[0] ?? "";
                expect(slugs.has(slug), `${framework}: ${entry}`).toBe(true);
            }
        }
    });

    it("names only cases a spec asks for, with requireCase", () => {
        for (const [framework, entries] of Object.entries(PENDING)) {
            for (const entry of entries) {
                const [slug = "", name] = entry.split("#");
                if (name === undefined) continue;
                const spec = new URL(
                    `../e2e/examples/${slug}.spec.ts`,
                    import.meta.url,
                );
                expect(existsSync(spec), `${framework}: ${entry}'s spec`).toBe(
                    true,
                );
                const source = existsSync(spec)
                    ? readFileSync(spec, "utf8")
                    : "";
                const asked = [
                    ...source.matchAll(
                        /requireCase\(\s*"([^"]+)"\s*,\s*"([^"]+)"\s*\)/g,
                    ),
                ].map((match) => pendingCase(match[1] ?? "", match[2] ?? ""));
                expect(asked, `${framework}: ${entry}`).toContain(entry);
            }
        }
    });
});
