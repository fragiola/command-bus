import { expect, type Page, test } from "@playwright/test";
import { openExample } from "../helpers";

/** The pixel at "row, column", whatever its ink. */
const pixel = (page: Page, at: string) =>
    page.getByRole("button", { name: new RegExp(`^Pixel ${at}:`) });

/** The pixel at "row, column", when it has this ink ("empty" for none). */
const inked = (page: Page, at: string, ink: string) =>
    page.getByRole("button", { name: `Pixel ${at}: ${ink}`, exact: true });

const painted = (page: Page) =>
    page.getByRole("status", { name: "Painted pixels" });

test("a recording replays the drawing, step by step", async ({ page }) => {
    await openExample(page, "macro-recorder");
    const status = page.getByRole("status", { name: "Recorder status" });
    const steps = page
        .getByRole("list", { name: "Recorded steps" })
        .getByRole("listitem");

    await page.getByRole("button", { name: "Record" }).click();
    await expect(status).toHaveText("Recording");
    await pixel(page, "1, 1").click();
    await pixel(page, "1, 2").click();
    await page.getByRole("radio", { name: "Red" }).click();
    await pixel(page, "2, 2").click();
    await page.getByRole("button", { name: "Stop", exact: true }).click();

    // the listener recorded the names and the payloads
    await expect(steps).toHaveText([
        /pixel\.paint.*1, 1 · Ink/,
        /pixel\.paint.*1, 2 · Ink/,
        /pixel\.paint.*2, 2 · Red/,
    ]);

    // not recording any more: this command is not a step
    await page.getByRole("button", { name: "Clear", exact: true }).click();
    await expect(painted(page)).toHaveText("0");
    await expect(steps).toHaveCount(3);

    await page.getByRole("button", { name: "Replay", exact: true }).click();
    await expect(inked(page, "1, 1", "Ink")).toBeVisible();
    await expect(inked(page, "1, 2", "Ink")).toBeVisible();
    await expect(inked(page, "2, 2", "Red")).toBeVisible();
    await expect(painted(page)).toHaveText("3");
    await expect(status).toHaveText("Idle");
});

test("undo drops the last command, from the button and from Ctrl+Z", async ({
    page,
}) => {
    await openExample(page, "macro-recorder");
    const undo = page.getByRole("button", { name: "Undo" });
    await expect(undo).toBeDisabled();

    await pixel(page, "3, 3").click();
    await page.getByRole("radio", { name: "Green" }).click();
    await pixel(page, "3, 4").click();
    await page.getByRole("button", { name: "Fill" }).click();
    await expect(painted(page)).toHaveText("144");

    await undo.click();
    await expect(painted(page)).toHaveText("2");
    await expect(inked(page, "3, 3", "Ink")).toBeVisible();
    await expect(inked(page, "3, 4", "Green")).toBeVisible();

    await page.keyboard.press("Control+z");
    await expect(inked(page, "3, 4", "empty")).toBeVisible();
    await expect(painted(page)).toHaveText("1");

    await undo.click();
    await expect(painted(page)).toHaveText("0");
    await expect(undo).toBeDisabled();
});

test("a step undone while recording leaves the recording", async ({ page }) => {
    await openExample(page, "macro-recorder");
    const steps = page
        .getByRole("list", { name: "Recorded steps" })
        .getByRole("listitem");

    await page.getByRole("button", { name: "Record" }).click();
    await pixel(page, "5, 5").click();
    await pixel(page, "5, 6").click();
    await expect(steps).toHaveCount(2);

    await page.getByRole("button", { name: "Undo" }).click();
    await expect(steps).toHaveCount(1);
    await expect(painted(page)).toHaveText("1");
});
