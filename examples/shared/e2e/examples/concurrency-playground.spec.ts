import { expect, type Page, test } from "@playwright/test";
import { openExample } from "../helpers";

/** Presses Run twice in a row on a policy's card and returns its log. */
async function runTwice(page: Page, policy: string) {
    await openExample(page, "concurrency-playground");
    const run = page.getByRole("button", {
        name: `Run ${policy}`,
        exact: true,
    });
    await run.click();
    await run.click();
    return page.getByRole("log", { name: `${policy} log`, exact: true });
}

test("parallel runs both calls", async ({ page }) => {
    const log = await runTwice(page, "parallel");
    await expect(log).toContainText("#1 done: run #1");
    await expect(log).toContainText("#2 done: run #2");
});

test("latest aborts the first call", async ({ page }) => {
    const log = await runTwice(page, "latest");
    await expect(log).toContainText("#1 superseded");
    await expect(log).toContainText("#2 done: run #2");
    await expect(log).not.toContainText("#1 done");
});

test("drop rejects the second call", async ({ page }) => {
    const log = await runTwice(page, "drop");
    await expect(log).toContainText("#2 dropped");
    await expect(log).toContainText("#1 done: run #1");
    await expect(log).not.toContainText("#2 started");
});

test("queue runs them one after the other", async ({ page }) => {
    const log = await runTwice(page, "queue");
    // the second call waits: only the first has started
    await expect(log.getByRole("listitem")).toHaveText(["#1 started"]);
    await expect(log).toContainText("#1 done: run #1");
    await expect(log).toContainText("#2 started");
    await expect(log).toContainText("#2 done: run #2");
});

test("queue-latest keeps one waiting call, the newest", async ({ page }) => {
    await openExample(page, "concurrency-playground");
    const run = page.getByRole("button", {
        name: "Run queue-latest",
        exact: true,
    });
    await run.click();
    await run.click();
    await run.click();
    const log = page.getByRole("log", {
        name: "queue-latest log",
        exact: true,
    });
    await expect(log).toContainText("#2 superseded");
    await expect(log).toContainText("#3 done: run #3");
    await expect(log).not.toContainText("#2 started");
});

test("share gives the second call the result of the first", async ({
    page,
}) => {
    const log = await runTwice(page, "share");
    await expect(log).toContainText("#1 done: run #1");
    await expect(log).toContainText("#2 done: run #1");
    await expect(log).not.toContainText("#2 started");
});

test("a card says it is running while a call is in flight", async ({
    page,
}) => {
    await openExample(page, "concurrency-playground");
    const status = page.getByRole("status", {
        name: "queue status",
        exact: true,
    });
    await expect(status).toHaveText("Idle");

    await page.getByRole("button", { name: "Run queue", exact: true }).click();
    await expect(status).toHaveText("Running");
    await expect(status).toHaveText("Idle");
});
