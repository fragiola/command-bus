// From Flow (fragiola/flow, examples/shared/e2e/smoke.spec.ts), same author and licence.
import { expect, test } from "@playwright/test";
import { listMetaSlugs } from "../scripts/examples-lib.ts";
import {
    card,
    collectErrors,
    EXAMPLES,
    openExample,
    reset,
    THEMES,
} from "./helpers";

// Every example mounts, draws its cards, names everything a user can focus or press, and logs no
// error, in every theme (`THEMES`: light, dark, ide, paper, terminal); a new example folder is
// covered without touching this file.

/** Examples that must exist: the smoke run is meaningless without them. */
const REQUIRED: string[] = ["counter", "concurrency-playground"];

const known = new Set(listMetaSlugs());
const missing = REQUIRED.filter((slug) => !known.has(slug));
if (missing.length > 0) {
    throw new Error(
        `smoke.spec.ts: REQUIRED names examples that do not exist: ${missing.join(", ")}`,
    );
}

test("the index lists every example", async ({ page }) => {
    await page.goto("./");
    await expect(page.getByTestId("stage").getByRole("link")).toHaveCount(
        EXAMPLES.length,
    );
});

for (const example of EXAMPLES) {
    for (const theme of THEMES) {
        test(`${example.slug} renders in ${theme.name}`, async ({ page }) => {
            const errors = collectErrors(page);
            await openExample(page, example.slug, { theme: theme.name });
            expect(await card(page).count()).toBeGreaterThan(0);
            // whatever takes focus or a press is named by the example
            const focusable = page
                .getByTestId("stage")
                .locator("button, input, select, textarea")
                .filter({ visible: true });
            expect(await focusable.count()).toBeGreaterThan(0);
            for (const element of await focusable.all()) {
                await expect(element).toHaveAccessibleName(/.+/);
            }
            // the site's Reset reloads the frame: the example must come back
            await reset(page);
            expect(errors).toEqual([]);
        });
    }
}
