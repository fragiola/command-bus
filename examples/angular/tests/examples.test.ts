// examples/react/tests/examples.test.ts for the Angular app.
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
import {
    collectFiles,
    type ExampleEntry,
    examplesApp,
    importsOf,
    listExampleSlugs as listSlugs,
    loadExamples,
} from "examples-shared/scripts/examples-lib";
import { beforeAll, describe, expect, it } from "vitest";

// The Angular side of the example contract (README): an example is standalone, OnPush components
// in `.ts` files (`index.ts` its entry, default-exporting the example, the templates inline),
// importing only what a consumer can copy; the code panel lists exactly the files it is compiled
// from; each example creates its own bus (`command.ts`) and binds its classes from `styles.ts`;
// `_kit/` is shared demo content only. Every example keeps the id it has in examples/react. What
// every framework shares (the metadata, its categories and its consistency with the folders) is
// checked in examples/shared/tests.

const APP = examplesApp("angular");
const EXAMPLES_DIR = APP.examplesDir;
const listExampleSlugs = () => listSlugs(APP);

/** What an example file may import, besides relative files inside examples/. */
const ALLOWED = [
    /^@angular\/core$/,
    // the Angular package re-exports the core: an example never imports @fragiola/command-bus
    /^@fragiola\/command-bus-angular$/,
];

/** Whether an example may import `specifier` (relative files aside). */
function allowed(specifier: string): boolean {
    return ALLOWED.some((pattern) => pattern.test(specifier));
}

/** Site files under examples/ that are not example code. */
const SITE_FILES = [/\.generated\.ts$/, /\.md$/, /\.css$/];

const KIT = join(EXAMPLES_DIR, "_kit");

/** The components' templates of a file: every `template: \`…\`` literal. */
function templatesOf(source: string): string {
    return [...source.matchAll(/\btemplate:\s*`([\s\S]*?)`/g)]
        .map((match) => match[1])
        .join("\n");
}

/**
 * Where a template styles itself instead of binding `styles.ts`: a `class="…"` or `class='…'`, a
 * string inside `[class]="…"`, a `[class.x]`, `[attr.class]`, `[className]` or `[ngClass]` binding
 * (a class from a part's state: its `data-*` and `aria-*` style it), or a `cn()`. Returns each
 * offending snippet.
 */
function inlineClasses(template: string): string[] {
    return [
        ...template.matchAll(
            /\sclass=("[^"]*"|'[^']*')|\[class\]="[^"]*['`][^"]*"|\[class\.[\w-]+\]|\[attr\.class\]|\[className\]|\[ngClass\]|\bcn\(/g,
        ),
    ].map((match) => match[0]);
}

/**
 * The classes a component's `host` sets itself: only `contents` is allowed, which takes the
 * component's own element out of the layout (the parts are its template's).
 */
function hostClasses(source: string): string[] {
    return [
        ...source.matchAll(/\bhost:\s*\{[^}]*?\bclass:\s*("[^"]*"|'[^']*')/g),
    ]
        .map((match) => (match[1] ?? "").slice(1, -1))
        .filter((value) => value !== "contents");
}

/** The `@Component`s of a file that are not `OnPush`: how many. */
function notOnPush(source: string): number {
    const components = source.match(/@Component\(\{/g)?.length ?? 0;
    const onPush =
        source.match(/\bchangeDetection:\s*ChangeDetectionStrategy\.OnPush\b/g)
            ?.length ?? 0;
    return components - onPush;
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
        expect(listExampleSlugs()).toEqual(listSlugs(examplesApp("react")));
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
            expect(files[0]).toBe(`${example.slug}/index.ts`);
            // closure: every relative import of a listed file is listed too
            for (const file of files) {
                const source = readFileSync(join(EXAMPLES_DIR, file), "utf-8");
                const relativeImports = importsOf(source).filter((s) =>
                    s.startsWith("."),
                );
                for (const specifier of relativeImports) {
                    const base = join(file, "..", specifier);
                    expect(
                        files.includes(base) || files.includes(`${base}.ts`),
                        `${file} → ${specifier}`,
                    ).toBe(true);
                }
            }
        }
    });

    it("refuses `@/` (reserved for packages), the core, the other adapters and anything else a consumer lacks", () => {
        expect(allowed("@/components/ui/switch")).toBe(false);
        expect(allowed("@fragiola/command-bus")).toBe(false);
        expect(allowed("@fragiola/command-bus-react")).toBe(false);
        expect(allowed("@fragiola/command-bus-angular/nope")).toBe(false);
        expect(allowed("@angular/common")).toBe(false);
        expect(allowed("@angular/forms")).toBe(false);
        expect(allowed("@angular/router")).toBe(false);
        expect(allowed("rxjs")).toBe(false);
        expect(allowed("examples-shared/themes")).toBe(false);
        expect(allowed("lodash")).toBe(false);
        expect(allowed("@fragiola/command-bus-angular")).toBe(true);
        expect(allowed("@angular/core")).toBe(true);
    });

    it("fail on a folder without metadata", async () => {
        const root = mkdtempSync(join(tmpdir(), "examples-angular-"));
        try {
            const app = examplesApp("angular", root);
            mkdirSync(join(app.examplesDir, "no-such-example"), {
                recursive: true,
            });
            writeFileSync(
                join(app.examplesDir, "no-such-example", "index.ts"),
                "export default class X {}\n",
            );
            await expect(loadExamples(app)).rejects.toThrow(
                /examples\/shared\/src\/meta\/no-such-example\.ts is missing/,
            );
        } finally {
            rmSync(root, { recursive: true, force: true });
        }
    });

    it("default-export their component from index.ts", () => {
        for (const slug of listExampleSlugs()) {
            expect(
                readFileSync(join(EXAMPLES_DIR, slug, "index.ts"), "utf-8"),
                `${slug}/index.ts`,
            ).toMatch(/^export default class \w+/m);
        }
    });

    it("are OnPush components: every state a template reads is a signal", () => {
        for (const file of walk(EXAMPLES_DIR)) {
            if (!file.endsWith(".ts")) continue;
            expect(
                notOnPush(readFileSync(file, "utf-8")),
                relative(EXAMPLES_DIR, file),
            ).toBe(0);
        }
    });

    it("finds a component that is not OnPush", () => {
        expect(notOnPush("@Component({ template: `` })")).toBe(1);
        expect(
            notOnPush(
                "@Component({ changeDetection: ChangeDetectionStrategy.OnPush, template: `` })",
            ),
        ).toBe(0);
    });

    it("create their own bus, once, in command.ts", () => {
        for (const slug of listExampleSlugs()) {
            const bus = readFileSync(
                join(EXAMPLES_DIR, slug, "command.ts"),
                "utf-8",
            );
            expect(bus, `${slug}/command.ts`).toMatch(/\bcreateCommand</);
            expect(bus, `${slug}/command.ts`).toMatch(
                /\bcreateCommandInjectors\(/,
            );
            for (const file of walk(join(EXAMPLES_DIR, slug))) {
                if (file.endsWith("command.ts")) continue;
                expect(
                    readFileSync(file, "utf-8"),
                    relative(EXAMPLES_DIR, file),
                ).not.toMatch(/\bcreateCommand(Injectors)?[<(]/);
            }
        }
    });

    it("keep their classes in styles.ts: no class string or cn() in a template", () => {
        for (const slug of listExampleSlugs()) {
            expect(
                statSync(join(EXAMPLES_DIR, slug, "styles.ts"), {
                    throwIfNoEntry: false,
                })?.isFile(),
                `${slug}/styles.ts`,
            ).toBe(true);
            for (const file of walk(join(EXAMPLES_DIR, slug))) {
                if (file.endsWith("styles.ts")) continue;
                const source = readFileSync(file, "utf-8");
                // looks go in styles.ts and are bound (`[class]="styles.part"`)
                expect(
                    inlineClasses(templatesOf(source)),
                    relative(EXAMPLES_DIR, file),
                ).toEqual([]);
                expect(
                    hostClasses(source),
                    relative(EXAMPLES_DIR, file),
                ).toEqual([]);
                // the templates are inline: none hides in a file this rule does not read
                expect(source, relative(EXAMPLES_DIR, file)).not.toMatch(
                    /\btemplateUrl\b/,
                );
            }
        }
    });

    it("finds inline classes the styles.ts rule forbids", () => {
        expect(inlineClasses('<div class="flex"></div>')).toHaveLength(1);
        expect(inlineClasses("<div class='flex'></div>")).toHaveLength(1);
        expect(inlineClasses(`<div [class]="'flex'"></div>`)).toHaveLength(1);
        expect(
            inlineClasses(`<div [class]="on ? 'a' : styles.b"></div>`),
        ).toHaveLength(1);
        expect(
            inlineClasses(`<div [class.active]="running()"></div>`),
        ).toHaveLength(1);
        expect(inlineClasses(`<div [attr.class]="x"></div>`)).toHaveLength(1);
        expect(inlineClasses(`<div [className]="x"></div>`)).toHaveLength(1);
        expect(inlineClasses(`<div [ngClass]="classes"></div>`)).toHaveLength(
            1,
        );
        expect(inlineClasses(`<div [class]="cn(a, b)"></div>`)).toHaveLength(1);
        expect(hostClasses(`host: { class: "contents" }`)).toEqual([]);
        expect(
            hostClasses(`host: { "data-x": "", class: "flex gap-2" }`),
        ).toEqual(["flex gap-2"]);
        expect(
            inlineClasses(
                `<div [class]="styles.cell"></div><p [class]="styles.dot(tone)"></p>`,
            ),
        ).toEqual([]);
        expect(
            templatesOf(
                'const a = 1;\n@Component({ template: `<div [class]="styles.a"></div>` })',
            ),
        ).toBe('<div [class]="styles.a"></div>');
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
                    s.startsWith("@fragiola/command-bus-angular"),
                ),
            );
        }
    });

    it("holds no styles: classes live in each example's styles.ts", () => {
        for (const file of walk(KIT)) {
            const source = readFileSync(file, "utf-8");
            expect(
                inlineClasses(templatesOf(source)),
                relative(EXAMPLES_DIR, file),
            ).toEqual([]);
            expect(hostClasses(source), relative(EXAMPLES_DIR, file)).toEqual(
                [],
            );
        }
    });
});
