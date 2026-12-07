import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { exportedNames } from "../../scripts/exported-names.ts";
import { DOCS_DIR, readConfig } from "../sources.ts";

// The API pages are written by hand: these checks fail when an export has no place in them, or
// when a page names something the packages do not export.

const root = join(import.meta.dirname, "../..");
const read = (path: string) => readFileSync(join(root, path), "utf8");
const page = (path: string) =>
    readFileSync(join(DOCS_DIR, `${path}.mdx`), "utf8");

/** The pages of the sidebar section whose label starts with `label`. */
function pagesOf(label: string): string[] {
    const section = readConfig().sections.find((entry) =>
        entry.label.startsWith(label),
    );
    return (section?.pages ?? []).flatMap((entry) =>
        "path" in entry ? [entry.path] : [],
    );
}

const CORE = exportedNames(read("packages/core/src/index.ts"));

/** Each binding package: its page, its entry, its factory and what the factory returns. */
const BINDINGS = [
    {
        framework: "react",
        entry: "packages/react/src/index.ts",
        source: "packages/react/src/hooks/create-command-hooks.ts",
        factory: "createCommandHooks",
        returns: ["useHandle", "useTransition", "useInstances"],
    },
    {
        framework: "vue",
        entry: "packages/vue/src/index.ts",
        source: "packages/vue/src/composables/create-command-composables.ts",
        factory: "createCommandComposables",
        returns: ["useHandle", "useTransition", "useInstances"],
    },
    {
        framework: "angular",
        entry: "packages/angular/src/public-api.ts",
        source: "packages/angular/src/lib/inject/create-command-injectors.ts",
        factory: "createCommandInjectors",
        returns: ["injectHandle", "injectTransition", "injectInstances"],
    },
    {
        framework: "svelte",
        entry: "packages/svelte/src/index.ts",
        source: "packages/svelte/src/runes/create-command-runes.svelte.ts",
        factory: "createCommandRunes",
        returns: ["useHandle", "useTransition", "useInstances"],
    },
] as const;

describe("the core's API pages", () => {
    const pages = pagesOf("API: core");
    const text = pages.map(page).join("\n");

    it("are the four pages of the core section", () => {
        expect(pages).toEqual([
            "api/create-command",
            "api/actions",
            "api/errors",
            "api/stores",
        ]);
    });

    it("name every export of @fragiola/command-bus", () => {
        expect(CORE.length).toBeGreaterThan(30);
        for (const name of CORE) {
            expect(text, name).toMatch(new RegExp(`\\b${name}\\b`));
        }
    });

    it("document every member of a bus", () => {
        const command = page("api/create-command");
        for (const member of [
            "actions",
            "handle",
            "dispatch",
            "has",
            "cancel",
            "on",
            "transitions",
            "instances",
        ]) {
            expect(command, member).toContain(`| \`${member}\` |`);
        }
    });

    it("list every concurrency policy, abort reason and event of the types", () => {
        const types = read("packages/core/src/bus/types.ts");
        const union = (name: string) => {
            const body =
                new RegExp(`export type ${name} =([\\s\\S]+?);\n\n`).exec(
                    types,
                )?.[1] ?? "";
            return [...body.matchAll(/"([a-z-]+)"/g)].map(([, value]) => value);
        };
        const policies = union("Concurrency");
        const reasons = union("AbortReason");
        expect(policies).toHaveLength(6);
        expect(reasons).toHaveLength(6);
        for (const policy of policies) {
            expect(page("api/actions"), policy).toContain(`| \`${policy}\` |`);
            expect(page("concepts/concurrency"), policy).toContain(
                `\`${policy}\``,
            );
        }
        for (const reason of reasons) {
            expect(page("api/errors"), reason).toContain(`| \`${reason}\` |`);
            expect(page("concepts/cancellation"), reason).toContain(
                `| \`${reason}\` |`,
            );
        }
        const events = /type: ((?:\s*\|?\s*"[a-z]+")+)/.exec(types)?.[1] ?? "";
        const names = [...events.matchAll(/"([a-z]+)"/g)].map(
            ([, value]) => value,
        );
        expect(names).toHaveLength(6);
        for (const name of names) {
            expect(page("concepts/events"), name).toContain(`| \`${name}\` |`);
            expect(page("api/create-command"), name).toContain(`"${name}"`);
        }
    });
});

describe("the bindings' API pages", () => {
    it("are one page per framework of the project", () => {
        expect(pagesOf("API: bindings")).toEqual(
            BINDINGS.map(({ framework }) => `api/bindings/${framework}`),
        );
    });

    for (const binding of BINDINGS) {
        it(`${binding.framework}: the page documents the factory and what it returns`, () => {
            const entry = read(binding.entry);
            const source = read(binding.source);
            // the package is the core plus its factory, and nothing else
            expect(entry).toContain('export * from "@fragiola/command-bus"');
            expect(exportedNames(entry)).toEqual([binding.factory]);
            expect(exportedNames(source)).toEqual([binding.factory]);
            expect(source).toContain(
                `return { ${binding.returns.join(", ")} };`,
            );

            const text = page(`api/bindings/${binding.framework}`);
            expect(text).toContain(
                `@fragiola/command-bus-${binding.framework}`,
            );
            for (const name of [binding.factory, ...binding.returns]) {
                expect(text, name).toContain(name);
            }
            for (const name of binding.returns) {
                expect(text, name).toContain(`## ${name}`);
            }
            // no other framework's names on this page
            for (const other of BINDINGS) {
                if (other.factory !== binding.factory) {
                    expect(text, other.factory).not.toContain(other.factory);
                }
            }
        });
    }
});
