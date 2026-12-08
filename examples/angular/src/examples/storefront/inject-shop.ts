import { signal } from "@angular/core";
import { sleep } from "../_kit/sleep";
import { injectHandle } from "./command";
import { discountOf, findProducts, PRODUCTS, SHIPPING } from "./data";

/**
 * The shop's handle: the state, and the handler of every command with the policy that fits it.
 * The counters count how many times each handler really ran, which is how many requests a
 * server would have received. Called in an injection context, it lives as long as its component.
 */
export function injectShop() {
    const products = signal(PRODUCTS);
    const discount = signal<number | undefined>(undefined);
    const shipping = signal<number | undefined>(undefined);
    const orders = signal(0);
    const searches = signal(0);
    const couponChecks = signal(0);
    let estimates = 0;

    // Search as you type. `debounce` waits for a pause before anything is sent; `latest` aborts
    // the request in flight when a newer one starts, so an old answer never lands on a new term.
    injectHandle(
        "catalog.search",
        async (term, { signal }) => {
            searches.update((count) => count + 1);
            await sleep(350, signal);
            return findProducts(term);
        },
        { debounce: 250, concurrency: "latest" },
    );

    // Add to cart. `queue` keeps every click and runs them in order; the lane is the product,
    // so two clicks on one product wait for each other and two products never do.
    injectHandle(
        "cart.add",
        async (id, { signal }) => {
            await sleep(500, signal);
            products.update((all) =>
                all.map((product) =>
                    product.id === id && product.stock > 0
                        ? {
                              ...product,
                              stock: product.stock - 1,
                              inCart: product.inCart + 1,
                          }
                        : product,
                ),
            );
        },
        { concurrency: "queue", lane: (id) => id },
    );

    // Coupon. `share`: a call that arrives while a check is in flight gets that check's answer.
    // Many clicks, one request, and every caller still receives the result.
    injectHandle(
        "coupon.check",
        async (code, { signal }) => {
            couponChecks.update((count) => count + 1);
            await sleep(700, signal);
            const percent = discountOf(code);
            discount.set(percent);
            return percent;
        },
        { concurrency: "share" },
    );

    // Shipping. The carrier is slow: `timeout` aborts a call that takes too long, and
    // `command.cancel` lets the customer give up sooner. Either way the signal stops the request.
    injectHandle(
        "shipping.estimate",
        async (_payload, { signal }) => {
            // a fixed pattern instead of luck: the carrier is too slow every other time
            const slow = estimates++ % 2 === 0;
            await sleep(slow ? 4000 : 600, signal);
            shipping.set(SHIPPING);
            return SHIPPING;
        },
        { timeout: 1500 },
    );

    // Place order. `drop`: while an order is being placed, another call is rejected at once.
    // A double click, or a click and a shortcut, can never order twice.
    injectHandle(
        "order.place",
        async (_payload, { signal }) => {
            await sleep(900, signal);
            products.update((all) =>
                all.map((product) => ({ ...product, inCart: 0 })),
            );
            discount.set(undefined);
            shipping.set(undefined);
            const number = orders() + 1;
            orders.set(number);
            return number;
        },
        { concurrency: "drop" },
    );

    return {
        products: products.asReadonly(),
        discount: discount.asReadonly(),
        shipping: shipping.asReadonly(),
        orders: orders.asReadonly(),
        searches: searches.asReadonly(),
        couponChecks: couponChecks.asReadonly(),
    };
}
