import { expect, test } from "@playwright/test";
import { openExample } from "../helpers";

test("typing runs one request, for the last term", async ({ page }) => {
    await openExample(page, "search");
    const results = page.getByRole("list", { name: "Results" });

    await page
        .getByRole("searchbox", { name: "Search fruit" })
        .pressSequentially("man", { delay: 30 });

    await expect(results.getByRole("listitem")).toHaveText([
        "Mandarin",
        "Mango",
    ]);
    await expect(page.getByRole("status", { name: "Requests" })).toHaveText(
        "1",
    );
});

test("a new term supersedes the request in flight", async ({ page }) => {
    await openExample(page, "search");
    const box = page.getByRole("searchbox", { name: "Search fruit" });
    const results = page.getByRole("list", { name: "Results" });

    await box.fill("ki");
    // after the debounce, while the first request is still in flight
    await expect(page.getByRole("status", { name: "Requests" })).toHaveText(
        "1",
    );
    await box.fill("pea");

    await expect(results.getByRole("listitem")).toHaveText(["Peach", "Pear"]);
    await expect(results).not.toContainText("Kiwi");
    await expect(page.getByRole("status", { name: "Superseded" })).toHaveText(
        "1",
    );
});
