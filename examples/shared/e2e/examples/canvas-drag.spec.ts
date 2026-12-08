import { expect, type Page, test } from "@playwright/test";
import { openExample } from "../helpers";

const counter = (page: Page, name: string) =>
    page.getByRole("status", { name, exact: true });

test("the arrow keys move a note at once, and the moves are saved once", async ({
    page,
}) => {
    await openExample(page, "canvas-drag");
    const note = page.getByRole("button", { name: "Ship the docs" });
    await expect(note).toContainText("24, 24");
    await expect(counter(page, "Board status")).toHaveText("No changes");

    await note.focus();
    for (let step = 1; step <= 5; step++) {
        await page.keyboard.press("ArrowRight");
        // the sync action applied it in the same task as the key press
        await expect(note).toContainText(`${24 + step * 16}, 24`);
    }
    await page.keyboard.press("ArrowDown");
    await expect(note).toContainText("104, 40");
    await expect(counter(page, "Moves")).toHaveText("6");

    await expect(counter(page, "Board status")).toHaveText("Saved");
    await expect(counter(page, "Saves")).toHaveText("1");
});

test("a drag is many moves and one save", async ({ page }) => {
    await openExample(page, "canvas-drag");
    const note = page.getByRole("button", { name: "Fix the drag jitter" });
    await expect(note).toContainText("216, 48");
    const box = await note.boundingBox();
    if (!box) throw new Error("the note is not drawn");

    await page.mouse.move(box.x + 30, box.y + 30);
    await page.mouse.down();
    await page.mouse.move(box.x + 150, box.y + 90, { steps: 20 });
    // dragging: the save has not run, the note is already there
    await expect(counter(page, "Saves")).toHaveText("0");
    await page.mouse.up();

    await expect(note).toContainText("336, 108");
    await expect
        .poll(async () => Number(await counter(page, "Moves").textContent()))
        .toBeGreaterThanOrEqual(10);

    await expect(counter(page, "Board status")).toHaveText("Saved");
    await expect(counter(page, "Saves")).toHaveText("1");
});
