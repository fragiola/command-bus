import { sleep } from "../_kit/sleep";
import { useHandle } from "./command";
import { discountOf, findProducts, PRODUCTS, SHIPPING } from "./data";

/**
 * The shop's handle: the state, and the handler of every command with the policy that fits it.
 * The counters count how many times each handler really ran, which is how many requests a
 * server would have received.
 */
export function useShop() {
    const products = $state(PRODUCTS.map((product) => ({ ...product })));
    let discount = $state<number>();
    let shipping = $state<number>();
    let orders = $state(0);
    let searches = $state(0);
    let couponChecks = $state(0);
    let estimates = 0;

    // Search as you type. `debounce` waits for a pause before anything is sent; `latest` aborts
    // the request in flight when a newer one starts, so an old answer never lands on a new term.
    useHandle(
        "catalog.search",
        async (term, { signal }) => {
            searches += 1;
            await sleep(350, signal);
            return findProducts(term);
        },
        { debounce: 250, concurrency: "latest" },
    );

    // Add to cart. `queue` keeps every click and runs them in order; the lane is the product,
    // so two clicks on one product wait for each other and two products never do.
    useHandle(
        "cart.add",
        async (id, { signal }) => {
            await sleep(500, signal);
            const product = products.find((product) => product.id === id);
            if (product && product.stock > 0) {
                product.stock -= 1;
                product.inCart += 1;
            }
        },
        { concurrency: "queue", lane: (id) => id },
    );

    // Coupon. `share`: a call that arrives while a check is in flight gets that check's answer.
    // Many clicks, one request, and every caller still receives the result.
    useHandle(
        "coupon.check",
        async (code, { signal }) => {
            couponChecks += 1;
            await sleep(700, signal);
            discount = discountOf(code);
            return discount;
        },
        { concurrency: "share" },
    );

    // Shipping. The carrier is slow: `timeout` aborts a call that takes too long, and
    // `command.cancel` lets the customer give up sooner. Either way the signal stops the request.
    useHandle(
        "shipping.estimate",
        async (_payload, { signal }) => {
            // a fixed pattern instead of luck: the carrier is too slow every other time
            const slow = estimates++ % 2 === 0;
            await sleep(slow ? 4000 : 600, signal);
            shipping = SHIPPING;
            return SHIPPING;
        },
        { timeout: 1500 },
    );

    // Place order. `drop`: while an order is being placed, another call is rejected at once.
    // A double click, or a click and a shortcut, can never order twice.
    useHandle(
        "order.place",
        async (_payload, { signal }) => {
            await sleep(900, signal);
            for (const product of products) product.inCart = 0;
            discount = undefined;
            shipping = undefined;
            orders += 1;
            return orders;
        },
        { concurrency: "drop" },
    );

    // read through getters: the state stays reactive where it is used
    return {
        get products() {
            return products;
        },
        get discount() {
            return discount;
        },
        get shipping() {
            return shipping;
        },
        get orders() {
            return orders;
        },
        get searches() {
            return searches;
        },
        get couponChecks() {
            return couponChecks;
        },
    };
}
