import { expect, test } from "@playwright/test";
import { openExample } from "../helpers";

test("the buttons dispatch and the handler owns the count", async ({
    page,
}) => {
    await openExample(page, "counter");
    const count = page.getByRole("status", { name: "Count" });
    await expect(count).toHaveText("0");

    await page.getByRole("button", { name: "Increment" }).click();
    await page.getByRole("button", { name: "Increment" }).click();
    await expect(count).toHaveText("2");

    await page.getByRole("button", { name: "Decrement" }).click();
    await expect(count).toHaveText("1");
});

test("reset shows its transition, then zeroes the count", async ({ page }) => {
    await openExample(page, "counter");
    const reset = page.getByRole("button", { name: "Reset" });

    await page.getByRole("button", { name: "Increment" }).click();
    await reset.click();
    await expect(reset).toHaveAttribute("aria-busy", "true");
    await expect(reset).toBeDisabled();

    await expect(page.getByRole("status", { name: "Count" })).toHaveText("0");
    await expect(reset).toBeEnabled();
    await expect(reset).not.toHaveAttribute("aria-busy", "true");
});
