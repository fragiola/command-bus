// From Flow (fragiola/flow, examples/shared/e2e/themes.spec.ts), same author and licence.
import { expect, type Page, test } from "@playwright/test";
import { card, openExample, THEMES } from "./helpers";

// The example themes (examples/shared/src/themes) are every app's, so their checks run here, on
// computed styles (verify by compiling, not by reading class names). A theme changes the shape of
// an example, not only its colours: a card's corners and frame (--cb-card-radius,
// --cb-card-border), its type (--cb-font) and its controls' corners (--cb-control-radius).

test("the themes paint different floors, whatever the page theme", async ({
    page,
}) => {
    const seen = new Set<string>();
    for (const theme of THEMES) {
        await page.goto(`./?theme=${theme.name}`);
        await expect(page.locator("body")).toHaveAttribute(
            "data-example-theme",
            theme.name,
        );
        seen.add(
            await page
                .getByTestId("stage")
                .evaluate((el) => getComputedStyle(el).backgroundColor),
        );
    }
    expect(seen.size).toBe(THEMES.length);
});

test("a theme declares the tokens the examples read", async ({ page }) => {
    for (const theme of THEMES) {
        await page.goto(`./?theme=${theme.name}`);
        const tokens = await page.getByTestId("stage").evaluate((el) => {
            const style = getComputedStyle(el);
            return [
                "--cb-font",
                "--cb-font-size",
                "--cb-card-radius",
                "--cb-card-border",
                "--cb-control-radius",
                "--cb-card-bg",
                "--cb-busy",
                "--cb-focus-line",
            ].map((name) => style.getPropertyValue(name).trim());
        });
        for (const value of tokens) expect(value, theme.name).not.toBe("");
    }
});

/** How the theme draws the counter: what the eye meets of a card and a button. */
async function shapeOf(page: Page) {
    const box = await card(page)
        .first()
        .evaluate((el) => {
            const style = getComputedStyle(el);
            return {
                radius: Number.parseFloat(style.borderTopLeftRadius),
                border: Number.parseFloat(style.borderTopWidth),
                font: style.fontFamily,
            };
        });
    const control = await page
        .getByRole("button", { name: "Increment" })
        .evaluate((el) =>
            Number.parseFloat(getComputedStyle(el).borderTopLeftRadius),
        );
    return { box, control };
}

test("a theme changes the shape of an example, not only its colours", async ({
    page,
}) => {
    const shapes = new Map<string, Awaited<ReturnType<typeof shapeOf>>>();
    for (const theme of THEMES) {
        await openExample(page, "counter", { theme: theme.name });
        shapes.set(theme.name, await shapeOf(page));
    }
    const light = shapes.get("light");
    const dark = shapes.get("dark");
    const ide = shapes.get("ide");
    const paper = shapes.get("paper");
    const terminal = shapes.get("terminal");
    // dark keeps light's shapes
    expect(dark?.box.radius).toBe(light?.box.radius);
    expect(dark?.control).toBe(light?.control);
    // ide: near-square cards
    expect(ide?.box.radius).toBeLessThan(light?.box.radius ?? 0);
    // paper: rounder cards, a serif
    expect(paper?.box.radius).toBeGreaterThan(light?.box.radius ?? 0);
    expect(paper?.box.font).toMatch(/serif/i);
    // terminal: square everything, heavy borders, a monospace
    expect(terminal?.box.radius).toBe(0);
    expect(terminal?.control).toBe(0);
    expect(terminal?.box.border).toBeGreaterThan(light?.box.border ?? 0);
    expect(terminal?.box.font).toMatch(/mono/i);
    // no two of these themes draw it alike
    const drawn = ["light", "ide", "paper", "terminal"].map((name) =>
        JSON.stringify(shapes.get(name)),
    );
    expect(new Set(drawn).size).toBe(drawn.length);
});
