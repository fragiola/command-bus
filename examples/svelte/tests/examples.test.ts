// examples/react/tests/examples.test.ts for the Svelte app.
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

// The Svelte side of the example contract (README): every example is in the manifest, keeps the id
// it has in examples/react, imports only what a consumer can copy, the code panel lists exactly
// the files it is compiled from, and each example creates its own bus (`command.ts`): `_kit/` is
// shared demo content only. What every framework shares (the metadata, its categories and its
// consistency with the folders) is checked in examples/shared/tests.

const APP = examplesApp("svelte");
const EXAMPLES_DIR = APP.examplesDir;
const listExampleSlugs = () => listSlugs(APP);

/** What an example file may import, besides relative files inside examples/. */
const ALLOWED = [
    // runes need no import; `svelte` itself is there for a type or a lifecycle function
    /^svelte$/,
    // the Svelte package re-exports the core: an example never imports @fragiola/command-bus
    /^@fragiola\/command-bus-svelte$/,
];

/** Whether an example may import `specifier` (relative files aside). */
function allowed(specifier: string): boolean {
    return ALLOWED.some((pattern) => pattern.test(specifier));
}

/** Site files under examples/ that are not example code. */
const SITE_FILES = [/\.generated\.ts$/, /\.md$/, /\.css$/];

const KIT = join(EXAMPLES_DIR, "_kit");

/** A component's markup: the file without its `<script>` and `<style>` blocks. */
function markupOf(source: string): string {
    return source.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/g, "");
}

/**
 * Where a component styles itself instead of binding `styles.ts`: a `class="…"`, a string inside
 * `class={…}`, a `class:` directive, a `cn()` call or a `<style>` block. Returns each offending
 * snippet.
 */
function inlineClasses(source: string): string[] {
    return [
        ...source.matchAll(/<style\b/g),
        ...markupOf(source).matchAll(
            /\sclass="[^"]*"|\sclass='[^']*'|\sclass=\{[^}]*['"`][^}]*\}|\sclass:[\w-]+|\bcn\(/g,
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
        expect(listExampleSlugs().length).toBeGreaterThan(0);
        // but those a later Epic brings here (`PENDING`, examples/shared/e2e/available.ts)
        expect(listExampleSlugs()).toEqual(
            listSlugs(examplesApp("react")).filter(
                (slug) => !PENDING.svelte.includes(slug),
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
            expect(files[0]).toBe(`${example.slug}/index.svelte`);
            // closure: every relative import of a listed file is listed too
            for (const file of files) {
                const source = readFileSync(join(EXAMPLES_DIR, file), "utf-8");
                const relativeImports = importsOf(source).filter((s) =>
                    s.startsWith("."),
                );
                for (const specifier of relativeImports) {
                    const resolved = files.some((listed) => {
                        // a component is imported with its extension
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

    it("refuses `@/` (reserved for packages), the core, the other frameworks and anything else a consumer lacks", () => {
        expect(allowed("@/components/ui/switch")).toBe(false);
        expect(allowed("@fragiola/command-bus")).toBe(false);
        expect(allowed("@fragiola/command-bus-react")).toBe(false);
        expect(allowed("@fragiola/command-bus-vue")).toBe(false);
        expect(allowed("@fragiola/command-bus-svelte/nope")).toBe(false);
        expect(allowed("examples-shared/themes")).toBe(false);
        expect(allowed("lodash")).toBe(false);
        // runes only: no stores
        expect(allowed("svelte/store")).toBe(false);
        expect(allowed("@fragiola/command-bus-svelte")).toBe(true);
        expect(allowed("svelte")).toBe(true);
    });

    it("fail on a folder without metadata", async () => {
        const root = mkdtempSync(join(tmpdir(), "examples-svelte-"));
        try {
            const app = examplesApp("svelte", root);
            mkdirSync(join(app.examplesDir, "no-such-example"), {
                recursive: true,
            });
            writeFileSync(
                join(app.examplesDir, "no-such-example", "index.svelte"),
                "<p>nothing</p>\n",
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
            expect(bus, `${slug}/command.ts`).toMatch(/\bcreateCommandRunes\(/);
            for (const file of walk(join(EXAMPLES_DIR, slug))) {
                if (file.endsWith("command.ts")) continue;
                expect(
                    readFileSync(file, "utf-8"),
                    relative(EXAMPLES_DIR, file),
                ).not.toMatch(/\bcreateCommand(Runes)?[<(]/);
            }
        }
    });

    it("keep their classes in styles.ts: no class string, class: or cn() in a .svelte", () => {
        for (const slug of listExampleSlugs()) {
            expect(
                statSync(join(EXAMPLES_DIR, slug, "styles.ts"), {
                    throwIfNoEntry: false,
                })?.isFile(),
                `${slug}/styles.ts`,
            ).toBe(true);
            for (const file of walk(join(EXAMPLES_DIR, slug))) {
                if (!file.endsWith(".svelte")) continue;
                expect(
                    inlineClasses(readFileSync(file, "utf-8")),
                    relative(EXAMPLES_DIR, file),
                ).toEqual([]);
            }
        }
    });

    it("finds inline classes the styles.ts rule forbids", () => {
        expect(inlineClasses('<div class="flex"></div>')).toHaveLength(1);
        expect(inlineClasses("<div class='flex'></div>")).toHaveLength(1);
        expect(inlineClasses("<div class={cn(a, b)}></div>")).toHaveLength(1);
        expect(
            inlineClasses('<div class={on ? "a" : styles.b}></div>'),
        ).toHaveLength(1);
        expect(inlineClasses("<div class={`x`}></div>")).toHaveLength(1);
        expect(inlineClasses("<div class:active={on}></div>")).toHaveLength(1);
        expect(
            inlineClasses("<p>x</p>\n<style>p { margin: 0 }</style>"),
        ).toHaveLength(1);
        expect(
            inlineClasses(
                '<script lang="ts">const label = "class";</script>\n<div class={styles.cell}></div><p class={styles.dot(tone)}></p>',
            ),
        ).toEqual([]);
    });

    it("are written with runes: no store, no legacy syntax", () => {
        for (const file of walk(EXAMPLES_DIR)) {
            if (!file.endsWith(".svelte")) continue;
            const source = readFileSync(file, "utf-8");
            expect(
                /\bexport let\b|\$:|\bon:[a-z]+|<slot\b|\$\$(props|restProps|slots)\b/.exec(
                    source,
                )?.[0],
                relative(EXAMPLES_DIR, file),
            ).toBeUndefined();
        }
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
                    s.startsWith("@fragiola/command-bus-svelte"),
                ),
            );
        }
    });

    it("holds no styles: classes live in each example's styles.ts", () => {
        for (const file of walk(KIT)) {
            if (!file.endsWith(".svelte")) continue;
            expect(
                inlineClasses(readFileSync(file, "utf-8")),
                relative(EXAMPLES_DIR, file),
            ).toEqual([]);
        }
    });
});
