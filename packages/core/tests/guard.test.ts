// The core's non-negotiable rules (AGENTS.md), each one a test: no framework import, zero
// dependencies of any kind, no global DOM, nothing only Node has, and no `any` in the exported
// declarations.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const root = join(import.meta.dirname, "..");
const src = join(root, "src");

function listFiles(dir: string): string[] {
    return readdirSync(dir).flatMap((name) => {
        const path = join(dir, name);
        return statSync(path).isDirectory() ? listFiles(path) : [path];
    });
}

/** Source text with comments and string literals blanked out, so only code is scanned. */
function codeOnly(source: string): string {
    return source.replace(
        /\/\*[\s\S]*?\*\/|\/\/[^\n]*|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`/g,
        (match) => (match.startsWith("/") ? "" : '""'),
    );
}

/** `file: match` for every match of `pattern` in the code of src/. */
function uses(pattern: RegExp, scan = codeOnly): string[] {
    return listFiles(src).flatMap((file) =>
        [...scan(readFileSync(file, "utf8")).matchAll(pattern)].map(
            (match) => `${file.slice(root.length + 1)}: ${match[0]}`,
        ),
    );
}

const GLOBAL_DOM =
    /(?<![.\w$])(document|window|requestAnimationFrame|cancelAnimationFrame|ResizeObserver|MutationObserver|IntersectionObserver|getComputedStyle|navigator|localStorage|sessionStorage|matchMedia)\b(?!\s*\??:)/g;

/** Node's own modules and globals: the core runs in a browser too. */
const NODE_ONLY =
    /(?:from\s+|import\s*\(\s*|require\s*\(\s*)["'](?:node:[^"']+|fs|path|os|process)["']|(?<![.\w$])(?:process|Buffer|__dirname)\b(?!\s*\??:)/g;

/** Any import that is not a relative path: the core has no dependency, framework or other. */
const PACKAGE_IMPORT =
    /(?:from\s+|import\s+|import\s*\(\s*|require\s*\(\s*)["'](?!\.)[^"']+["']/g;

const ANY = /(?<![\w$])any(?![\w$])/g;

describe("core package guard", () => {
    it("has no runtime, peer or optional dependencies", () => {
        const manifest = JSON.parse(
            readFileSync(join(root, "package.json"), "utf8"),
        ) as Record<string, object | undefined>;

        expect(
            [
                "dependencies",
                "peerDependencies",
                "optionalDependencies",
            ].flatMap((field) => Object.keys(manifest[field] ?? {})),
        ).toEqual([]);
    });

    it("imports nothing but its own files", () => {
        expect(uses(PACKAGE_IMPORT, (source) => source)).toEqual([]);
    });

    it("uses nothing only Node has", () => {
        expect(uses(NODE_ONLY, (source) => source)).toEqual([]);
    });

    // A bus has no root element, so there is no owner document to go through. The one global it
    // reads is the animation frame of `throttle: "frame"`, behind a `typeof` guard and with a
    // timer fallback, in the bus file only.
    it("touches no global DOM, except the guarded animation frame of the bus", () => {
        expect(uses(GLOBAL_DOM).sort()).toEqual([
            "src/bus/bus.ts: cancelAnimationFrame",
            "src/bus/bus.ts: requestAnimationFrame",
            "src/bus/bus.ts: requestAnimationFrame",
        ]);
        expect(readFileSync(join(src, "bus/bus.ts"), "utf8")).toContain(
            'typeof requestAnimationFrame === "function"',
        );
    });

    it("has no `any` in its sources", () => {
        expect(uses(ANY)).toEqual([]);
    });
});
