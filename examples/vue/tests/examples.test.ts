// From Splitter (fragiola/splitter, examples/vue/tests/examples.test.ts), same author and licence.
import {
    existsSync,
    mkdirSync,
    mkdtempSync,
    readdirSync,
    readFileSync,
    rmSync,
    statSync,
    writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import { PENDING } from "examples-shared/e2e/available";
import {
    collectFiles,
    type ExampleEntry,
    examplesApp,
    importsOf,
    listExampleSlugs as listSlugs,
    loadExamples,
} from "examples-shared/scripts/examples-lib";
import { beforeAll, describe, expect, it } from "vitest";

// The Vue side of the example contract (README): every example is in the manifest, is a
// single-file component (`index.vue` its entry) with plain TypeScript siblings, imports only what
// a consumer can copy, the code panel lists exactly the files it is compiled from, and each
// example creates its own bus (`command.ts`): `_kit/` is shared demo content only. What every
// framework shares (the metadata, its categories and its consistency with the folders) is checked
// in examples/shared/tests.

const APP = examplesApp("vue");
const EXAMPLES_DIR = APP.examplesDir;
const listExampleSlugs = () => listSlugs(APP);

/** What an example file may import, besides relative files inside examples/. */
const ALLOWED = [
    /^vue$/,
    // the Vue package re-exports the core: an example never imports @fragiola/command-bus
    /^@fragiola\/command-bus-vue$/,
];

/** Whether an example may import `specifier` (relative files aside). */
function allowed(specifier: string): boolean {
    return ALLOWED.some((pattern) => pattern.test(specifier));
}

/** Site files under examples/ that are not example code. */
const SITE_FILES = [/\.generated\.ts$/, /\.md$/, /\.css$/];

const KIT = join(EXAMPLES_DIR, "_kit");

/**
 * Where a `.vue` styles itself instead of binding `styles.ts`: a `class="…"`, a `:class` (or
 * `v-bind:class`) whose expression holds a string, a `cn()` call, or a `<style>` block. Returns
 * each offending snippet.
 */
function inlineClasses(source: string): string[] {
    return [
        ...source.matchAll(
            /(?<![:\w-])class=(?:"[^"]*"|'[^']*')|(?::|v-bind:)class="[^"]*['`][^"]*"|\bcn\(|<style\b/g,
        ),
    ].map((match) => match[0]);
}

function walk(dir: string): string[] {
    if (!existsSync(dir)) return [];
    return readdirSync(dir).flatMap((name) => {
        const path = join(dir, name);
        return statSync(path).isDirectory() ? walk(path) : [path];
    });
}

let examples: ExampleEntry[] = [];

beforeAll(async () => {
    examples = await loadExamples(APP);
});

describe("the examples", () => {
    it("are all in the manifest, each with a valid meta", () => {
        expect(examples.map((e) => e.slug).sort()).toEqual(listExampleSlugs());
    });

    it("are every example of examples/react, with the same ids", () => {
        // Vue is a complete framework (examples/shared/e2e/available.ts): it ships every example
        // but those a later Epic brings to it (`PENDING`)
        expect(listExampleSlugs().length).toBeGreaterThan(0);
        expect(listExampleSlugs()).toEqual(
            listSlugs(examplesApp("react")).filter(
                (slug) => !PENDING.vue.includes(slug),
            ),
        );
    });

    it("import only what a consumer can copy", () => {
        const files = walk(EXAMPLES_DIR)
            .map((file) => relative(EXAMPLES_DIR, file))
            .filter(
                (file) => !SITE_FILES.some((pattern) => pattern.test(file)),
            );
        for (const file of files) {
            const source = readFileSync(join(EXAMPLES_DIR, file), "utf-8");
            for (const specifier of importsOf(source)) {
                if (specifier.startsWith(".")) continue;
                expect(
                    allowed(specifier),
                    `${file} imports "${specifier}"`,
                ).toBe(true);
            }
        }
    });

    it("show in the code panel exactly the files they are compiled from", () => {
        for (const example of examples) {
            const { files } = collectFiles(APP, example.slug);
            expect(example.files).toEqual(files);
            expect(files[0]).toBe(`${example.slug}/index.vue`);
            // closure: every relative import of a listed file is listed too
            for (const file of files) {
                const source = readFileSync(join(EXAMPLES_DIR, file), "utf-8");
                const relativeImports = importsOf(source).filter((s) =>
                    s.startsWith("."),
                );
                for (const specifier of relativeImports) {
                    const resolved = files.some((listed) => {
                        const base = join(file, "..", specifier);
                        return [base, `${base}.ts`].some(
                            (candidate) =>
                                relative(
                                    EXAMPLES_DIR,
                                    join(EXAMPLES_DIR, candidate),
                                ) === listed,
                        );
                    });
                    expect(resolved, `${file} → ${specifier}`).toBe(true);
                }
            }
        }
    });

    it("refuses `@/` (reserved for packages), the core, React's package and anything else a consumer lacks", () => {
        expect(allowed("@/components/ui/switch")).toBe(false);
        expect(allowed("@fragiola/command-bus")).toBe(false);
        expect(allowed("@fragiola/command-bus-react")).toBe(false);
        expect(allowed("@fragiola/command-bus-vue/nope")).toBe(false);
        expect(allowed("examples-shared/themes")).toBe(false);
        expect(allowed("react")).toBe(false);
        expect(allowed("lodash")).toBe(false);
        expect(allowed("@fragiola/command-bus-vue")).toBe(true);
        expect(allowed("vue")).toBe(true);
    });

    it("fail on a folder without metadata", async () => {
        const root = mkdtempSync(join(tmpdir(), "examples-vue-"));
        try {
            const app = examplesApp("vue", root);
            mkdirSync(join(app.examplesDir, "no-such-example"), {
                recursive: true,
            });
            writeFileSync(
                join(app.examplesDir, "no-such-example", "index.vue"),
                "<template><div /></template>\n",
            );
            await expect(loadExamples(app)).rejects.toThrow(
                /examples\/shared\/src\/meta\/no-such-example\.ts is missing/,
            );
        } finally {
            rmSync(root, { recursive: true, force: true });
        }
    });

    it("create their own bus, once, in command.ts", () => {
        for (const slug of listExampleSlugs()) {
            const bus = readFileSync(
                join(EXAMPLES_DIR, slug, "command.ts"),
                "utf-8",
            );
            expect(bus, `${slug}/command.ts`).toMatch(/\bcreateCommand</);
            expect(bus, `${slug}/command.ts`).toMatch(
                /\bcreateCommandComposables\(/,
            );
            for (const file of walk(join(EXAMPLES_DIR, slug))) {
                if (file.endsWith("command.ts")) continue;
                expect(
                    readFileSync(file, "utf-8"),
                    relative(EXAMPLES_DIR, file),
                ).not.toMatch(/\bcreateCommand(Composables)?[<(]/);
            }
        }
    });

    it("are single-file components with a typed setup script", () => {
        for (const slug of listExampleSlugs()) {
            for (const file of walk(join(EXAMPLES_DIR, slug))) {
                if (!file.endsWith(".vue")) continue;
                expect(
                    readFileSync(file, "utf-8"),
                    relative(EXAMPLES_DIR, file),
                ).toMatch(/^<script setup lang="ts">/);
            }
        }
    });

    it("keep their classes in styles.ts: no class string, cn() or <style> in a .vue", () => {
        for (const slug of listExampleSlugs()) {
            expect(
                statSync(join(EXAMPLES_DIR, slug, "styles.ts"), {
                    throwIfNoEntry: false,
                })?.isFile(),
                `${slug}/styles.ts`,
            ).toBe(true);
            for (const file of walk(join(EXAMPLES_DIR, slug))) {
                if (!file.endsWith(".vue")) continue;
                // looks go in styles.ts and are bound (`:class="styles.part"`)
                expect(
                    inlineClasses(readFileSync(file, "utf-8")),
                    relative(EXAMPLES_DIR, file),
                ).toEqual([]);
            }
        }
    });

    it("finds inline classes the styles.ts rule forbids", () => {
        expect(inlineClasses('<div class="flex" />')).toHaveLength(1);
        expect(inlineClasses("<div class='flex' />")).toHaveLength(1);
        expect(inlineClasses('<div :class="cn(a, b)" />')).toHaveLength(1);
        expect(
            inlineClasses(`<div :class="on ? 'a' : styles.b" />`),
        ).toHaveLength(1);
        expect(inlineClasses('<div :class="`x`" />')).toHaveLength(1);
        expect(
            inlineClasses(`<div v-bind:class="['a', styles.b]" />`),
        ).toHaveLength(1);
        expect(inlineClasses("<style scoped>.a {}</style>")).toHaveLength(1);
        expect(
            inlineClasses(
                '<div :class="styles.cell" /><p :class="styles.dot(tone)" />',
            ),
        ).toEqual([]);
    });
});

/**
 * A colour written as a value (hex, a colour function) or a Tailwind palette colour: the examples
 * paint with the palette roles and the theme's `--cb-*` tokens only.
 */
const FIXED_COLOUR =
    /#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?|oklch|oklab|lab|lch|color)\(|\b(?:bg|text|border|fill|stroke|outline|ring|from|via|to|decoration|shadow|accent|caret)-(?:white|black|(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d+)\b/;

describe("the styles", () => {
    const styles = () =>
        walk(EXAMPLES_DIR).filter((file) => file.endsWith("styles.ts"));

    it("use no fixed colour", () => {
        expect(styles().length).toBeGreaterThan(0);
        for (const file of styles()) {
            const source = readFileSync(file, "utf-8");
            expect(
                FIXED_COLOUR.exec(source)?.[0],
                relative(EXAMPLES_DIR, file),
            ).toBeUndefined();
        }
    });

    it("find what they forbid", () => {
        for (const colour of [
            "#fff",
            "oklch(0.5 0 0)",
            "bg-red-500",
            "text-white",
        ]) {
            expect(FIXED_COLOUR.test(colour), colour).toBe(true);
        }
        for (const ok of [
            "bg-palette-base",
            "border-(--cb-card-line)",
            "text-palette-accent/85",
        ]) {
            expect(FIXED_COLOUR.test(ok), ok).toBe(false);
        }
    });
});

describe("the kit", () => {
    it("creates no bus: it is demo content, the examples own their commands", () => {
        for (const file of walk(KIT)) {
            const source = readFileSync(file, "utf-8");
            expect(
                importsOf(source),
                relative(EXAMPLES_DIR, file),
            ).not.toSatisfy((specifiers: string[]) =>
                specifiers.some((s) =>
                    s.startsWith("@fragiola/command-bus-vue"),
                ),
            );
        }
    });

    it("holds no styles: classes live in each example's styles.ts", () => {
        for (const file of walk(KIT)) {
            if (!file.endsWith(".vue")) continue;
            expect(
                inlineClasses(readFileSync(file, "utf-8")),
                relative(EXAMPLES_DIR, file),
            ).toEqual([]);
        }
    });
});
