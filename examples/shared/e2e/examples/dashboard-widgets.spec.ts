import { expect, type Page, test } from "@playwright/test";
import { openExample } from "../helpers";

const toolbar = (page: Page) =>
    page.getByRole("toolbar", { name: "Dashboard" });

const widget = (page: Page, name: string) =>
    page.getByRole("region", { name, exact: true });

const status = (page: Page, name: string) =>
    page.getByRole("status", { name: `${name} status`, exact: true });

const WIDGETS = ["Revenue", "Visitors", "Errors", "Latency"];

test("the toolbar refreshes one widget, by the instance it found", async ({
    page,
}) => {
    await openExample(page, "dashboard-widgets");
    await expect(status(page, "Revenue")).toHaveText("Refreshes: 0");

    await toolbar(page)
        .getByRole("button", { name: "Refresh Revenue" })
        .click();
    // its own spinner, and nobody else's
    await expect(status(page, "Revenue")).toHaveText("Refreshing…");
    await expect(widget(page, "Revenue")).toHaveAttribute("aria-busy", "true");
    await expect(status(page, "Visitors")).toHaveText("Refreshes: 0");

    await expect(status(page, "Revenue")).toHaveText("Refreshes: 1");
    await expect(status(page, "Visitors")).toHaveText("Refreshes: 0");
});

test("Refresh all reaches every mounted widget", async ({ page }) => {
    await openExample(page, "dashboard-widgets");
    await expect(
        page.getByRole("status", { name: "Mounted widgets" }),
    ).toHaveText("4");

    await page.getByRole("button", { name: "Refresh all" }).click();
    for (const name of WIDGETS) {
        await expect(status(page, name)).toHaveText("Refreshes: 1");
    }
});

test("a widget cancels its own refresh and leaves the others running", async ({
    page,
}) => {
    await openExample(page, "dashboard-widgets");

    await page.getByRole("button", { name: "Refresh all" }).click();
    await page.getByRole("button", { name: "Cancel Visitors" }).click();

    await expect(status(page, "Visitors")).toHaveText("Cancelled");
    for (const name of WIDGETS.filter((other) => other !== "Visitors")) {
        await expect(status(page, name)).toHaveText("Refreshes: 1");
    }

    // a widget refreshes itself too, with the same command
    await widget(page, "Visitors")
        .getByRole("button", { name: "Refresh Visitors" })
        .click();
    await expect(status(page, "Visitors")).toHaveText("Refreshes: 1");
});

test("the toolbar follows the widgets that are added and removed", async ({
    page,
}) => {
    await openExample(page, "dashboard-widgets");
    const count = page.getByRole("status", { name: "Mounted widgets" });
    const refreshSignups = toolbar(page).getByRole("button", {
        name: "Refresh Signups",
    });
    await expect(count).toHaveText("4");
    await expect(refreshSignups).toHaveCount(0);

    await page.getByRole("button", { name: "Add Signups" }).click();
    await expect(widget(page, "Signups")).toBeVisible();
    await expect(count).toHaveText("5");
    await refreshSignups.click();
    await expect(status(page, "Signups")).toHaveText("Refreshes: 1");

    await page.getByRole("button", { name: "Remove Revenue" }).click();
    await expect(widget(page, "Revenue")).toHaveCount(0);
    await expect(count).toHaveText("4");
    await expect(
        toolbar(page).getByRole("button", { name: "Refresh Revenue" }),
    ).toHaveCount(0);
    await expect(
        page.getByRole("button", { name: "Add Revenue" }),
    ).toBeVisible();
});
