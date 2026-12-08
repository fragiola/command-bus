import { expect, type Page, test } from "@playwright/test";
import { openExample } from "../helpers";

const column = (page: Page, name: string) =>
    page.getByRole("list", { name, exact: true });

/** A task's card, in a column. */
const task = (page: Page, name: string, title: string) =>
    column(page, name).getByRole("listitem").filter({ hasText: title });

/** The entries of a command in the Activity log. */
const entries = (page: Page, command: string) =>
    page
        .getByRole("log", { name: "Activity" })
        .getByRole("listitem")
        .filter({ hasText: command });

const FIRST = "Design the command palette";

test("a button, the palette, a shortcut and a teammate send the same command", async ({
    page,
}) => {
    await openExample(page, "task-board");
    const moves = entries(page, "task.move");
    await expect(task(page, "To do", FIRST)).toBeVisible();

    // 1. a button of the task
    await page.getByRole("button", { name: `Move ${FIRST} forward` }).click();
    await expect(task(page, "Doing", FIRST)).toBeVisible();
    await expect(moves).toHaveCount(1);

    // 2. the command palette, on the selected task (the first one)
    await page.keyboard.press("Control+k");
    await page
        .getByRole("combobox", { name: "Search commands" })
        .fill("forward");
    await page.getByRole("option", { name: /Move forward/ }).click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(task(page, "Done", FIRST)).toBeVisible();
    await expect(moves).toHaveCount(2);

    // 3. a keyboard shortcut
    await page.keyboard.press("Shift+ArrowLeft");
    await expect(task(page, "Doing", FIRST)).toBeVisible();
    await expect(moves).toHaveCount(3);

    // 4. a teammate's message, dispatched by name
    await page.getByRole("button", { name: "Teammate" }).click();
    await expect(
        task(page, "Doing", "Wire the keyboard shortcuts"),
    ).toBeVisible();
    await expect(moves).toHaveCount(4);

    // the log saw the four of them, and each one settled
    await expect(moves.filter({ hasText: "running" })).toHaveCount(0);
    await expect(moves.filter({ hasText: "aborted" })).toHaveCount(0);
    await expect(moves.first()).toContainText("id: t2, to: doing");
});

test("the palette opens from its button and runs with the keyboard", async ({
    page,
}) => {
    await openExample(page, "task-board");
    await expect(task(page, "Done", "Set up the project")).toBeVisible();

    await page.getByRole("button", { name: "Commands" }).click();
    const filter = page.getByRole("combobox", { name: "Search commands" });
    await expect(filter).toBeFocused();
    await filter.fill("clear");
    await expect(page.getByRole("option")).toHaveText([/Clear done tasks/]);
    await page.keyboard.press("Enter");

    await expect(column(page, "Done").getByRole("listitem")).toHaveCount(0);
    await expect(entries(page, "board.clear")).toHaveCount(1);
});

test("a new task and the filter go through the bus too", async ({ page }) => {
    await openExample(page, "task-board");

    await page
        .getByRole("textbox", { name: "New task" })
        .fill("Write the docs");
    await page.getByRole("button", { name: "Add task" }).click();
    await expect(task(page, "To do", "Write the docs")).toBeVisible();
    await expect(entries(page, "task.add")).toContainText(
        "title: Write the docs",
    );

    // a sync action: in the log as any other command
    await page.getByRole("button", { name: "Sam's" }).click();
    await expect(task(page, "To do", FIRST)).toHaveCount(0);
    await expect(
        task(page, "To do", "Wire the keyboard shortcuts"),
    ).toBeVisible();
    await expect(entries(page, "filter.set")).toContainText("sam");
});

test("a task shows its own pending state, and waiting calls can be cancelled", async ({
    page,
}) => {
    await openExample(page, "task-board");
    const second = "Wire the keyboard shortcuts";

    // two changes: the second waits in the queue behind the first
    await page.getByRole("button", { name: `Move ${FIRST} forward` }).click();
    await page.getByRole("button", { name: `Move ${second} forward` }).click();
    await expect(task(page, "To do", second)).toHaveAttribute(
        "aria-busy",
        "true",
    );
    await expect(
        task(page, "Doing", "Write the activity log"),
    ).not.toHaveAttribute("aria-busy", "true");

    await page.getByRole("button", { name: "Cancel pending" }).click();
    await expect(
        entries(page, "task.move").filter({ hasText: "id: t2" }),
    ).toContainText("aborted: cancelled");
    await expect(task(page, "To do", second)).not.toHaveAttribute(
        "aria-busy",
        "true",
    );
});
