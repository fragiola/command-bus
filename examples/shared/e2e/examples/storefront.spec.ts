import { expect, type Page, test } from "@playwright/test";
import { openExample } from "../helpers";

const counter = (page: Page, name: string) =>
    page.getByRole("status", { name, exact: true });

const products = (page: Page) =>
    page.getByRole("list", { name: "Products" }).getByRole("listitem");

const cart = (page: Page) =>
    page.getByRole("list", { name: "Cart" }).getByRole("listitem");

const add = (page: Page, product: string) =>
    page.getByRole("button", { name: `Add ${product} to cart` });

test("typing runs one request, for the last term", async ({ page }) => {
    await openExample(page, "storefront");
    await expect(products(page)).toHaveCount(6);

    await page
        .getByRole("searchbox", { name: "Search products" })
        .pressSequentially("ket", { delay: 30 });

    await expect(products(page)).toHaveText([/Gooseneck kettle/]);
    await expect(counter(page, "Requests sent")).toHaveText("1");
    await expect(counter(page, "Calls superseded")).toHaveText("2");
});

test("add to cart queues per product, and the stock follows", async ({
    page,
}) => {
    await openExample(page, "storefront");

    await add(page, "Espresso beans").click();
    await add(page, "Espresso beans").click();
    await add(page, "Hand grinder").click();

    await expect(cart(page)).toHaveText([
        /Espresso beans × 2/,
        /Hand grinder × 1/,
    ]);
    await expect(
        products(page).filter({ hasText: "Espresso beans" }),
    ).toContainText("3 left");
    await expect(
        products(page).filter({ hasText: "Hand grinder" }),
    ).toContainText("1 left");
});

test("three clicks on the coupon share one request", async ({ page }) => {
    await openExample(page, "storefront");
    const apply = page.getByRole("button", { name: "Apply coupon" });

    await apply.click();
    await apply.click();
    await apply.click();

    await expect(counter(page, "Coupon status")).toHaveText("10% off");
    await expect(counter(page, "Coupon clicks")).toHaveText("3");
    await expect(counter(page, "Coupon requests")).toHaveText("1");
});

test("the shipping estimate times out, then answers", async ({ page }) => {
    await openExample(page, "storefront");
    const shipping = counter(page, "Shipping status");
    await expect(shipping).toHaveText("Not estimated");

    await page.getByRole("button", { name: "Estimate" }).click();
    await expect(shipping).toHaveText("Timed out");

    await page.getByRole("button", { name: "Try again" }).click();
    await expect(shipping).toHaveText("$4.90");
});

test("the shipping estimate can be cancelled", async ({ page }) => {
    await openExample(page, "storefront");

    await page.getByRole("button", { name: "Estimate" }).click();
    await page.getByRole("button", { name: "Cancel" }).click();

    await expect(counter(page, "Shipping status")).toHaveText("Cancelled");
});

test("a double click on Place order orders once", async ({ page }) => {
    await openExample(page, "storefront");
    const place = page.getByRole("button", { name: "Place order" });
    await expect(place).toBeDisabled();

    await add(page, "Stoneware mug").click();
    await expect(cart(page)).toHaveText([/Stoneware mug × 1/]);
    await expect(counter(page, "Total")).toHaveText("$18.00");

    await place.dblclick();

    await expect(counter(page, "Orders placed")).toHaveText("1");
    await expect(counter(page, "Clicks ignored")).toHaveText("1");
    await expect(cart(page)).toHaveCount(0);
});
