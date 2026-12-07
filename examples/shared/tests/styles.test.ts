import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { FRAMEWORKS } from "../src/framework.ts";

// examples/react vendors Fragiola UI's stylesheet and palettes (scripts/vendor-fragiola.ts); the
// other apps hold copies. Each file opens with one comment line saying where it comes from; the
// rest must be the same in every app.

const EXAMPLES = join(import.meta.dirname, "../..");
const stylesOf = (framework: string) => join(EXAMPLES, framework, "src/styles");

const files = (dir: string): string[] =>
    readdirSync(dir, { withFileTypes: true, recursive: true })
        .filter((entry) => entry.isFile())
        .map((entry) =>
            join(entry.parentPath, entry.name).slice(dir.length + 1),
        )
        .sort();

const body = (file: string) =>
    readFileSync(file, "utf8").split("\n").slice(1).join("\n");

describe("the apps' styles", () => {
    const reference = files(stylesOf("react"));

    for (const framework of FRAMEWORKS.filter((name) => name !== "react")) {
        it(`${framework} holds the files of examples/react, unchanged`, () => {
            expect(files(stylesOf(framework))).toEqual(reference);
            for (const file of reference) {
                expect(body(join(stylesOf(framework), file)), file).toBe(
                    body(join(stylesOf("react"), file)),
                );
            }
        });
    }
});
