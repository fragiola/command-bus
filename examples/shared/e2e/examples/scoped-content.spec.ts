import { expect, test } from "@playwright/test";
import { openExample } from "../helpers";

test("a message goes to the panel of the instance it names", async ({
    page,
}) => {
    await openExample(page, "scoped-content");
    const left = page.getByRole("region", { name: "Left panel" });
    const right = page.getByRole("region", { name: "Right panel" });

    await page.getByRole("textbox", { name: "Message" }).fill("hello");
    await page.getByRole("button", { name: "Show in Left panel" }).click();
    await expect(left).toContainText("hello");
    await expect(right).not.toContainText("hello");

    await page.getByRole("textbox", { name: "Message" }).fill("world");
    await page.getByRole("button", { name: "Show in Right panel" }).click();
    await expect(right).toContainText("world");
    await expect(left).toContainText("hello");
});

test("the toolbar lists the panels that are mounted", async ({ page }) => {
    await openExample(page, "scoped-content");
    const showRight = page.getByRole("button", { name: "Show in Right panel" });
    await expect(showRight).toBeVisible();

    await page.getByRole("checkbox", { name: "Right panel" }).uncheck();
    await expect(showRight).toHaveCount(0);
    await expect(
        page.getByRole("button", { name: "Show in Left panel" }),
    ).toBeVisible();

    await page.getByRole("checkbox", { name: "Right panel" }).check();
    await expect(showRight).toBeVisible();
});
