import { ref, shallowRef } from "vue";
import { sleep } from "../_kit/sleep";
import { useHandle } from "./command";
import { discountOf, findProducts, PRODUCTS, SHIPPING } from "./data";

/**
 * The shop's handle: the state, and the handler of every command with the policy that fits it.
 * The counters count how many times each handler really ran, which is how many requests a
 * server would have received.
 */
export function useShop() {
    const products = shallowRef(PRODUCTS);
    const discount = ref<number>();
    const shipping = ref<number>();
    const orders = ref(0);
    const searches = ref(0);
    const couponChecks = ref(0);
    let estimates = 0;

    // Search as you type. `debounce` waits for a pause before anything is sent; `latest` aborts
    // the request in flight when a newer one starts, so an old answer never lands on a new term.
    useHandle(
        "catalog.search",
        async (term, { signal }) => {
            searches.value++;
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
            products.value = products.value.map((product) =>
                product.id === id && product.stock > 0
                    ? {
                          ...product,
                          stock: product.stock - 1,
                          inCart: product.inCart + 1,
                      }
                    : product,
            );
        },
        { concurrency: "queue", lane: (id) => id },
    );

    // Coupon. `share`: a call that arrives while a check is in flight gets that check's answer.
    // Many clicks, one request, and every caller still receives the result.
    useHandle(
        "coupon.check",
        async (code, { signal }) => {
            couponChecks.value++;
            await sleep(700, signal);
            const percent = discountOf(code);
            discount.value = percent;
            return percent;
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
            shipping.value = SHIPPING;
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
            products.value = products.value.map((product) => ({
                ...product,
                inCart: 0,
            }));
            discount.value = undefined;
            shipping.value = undefined;
            return ++orders.value;
        },
        { concurrency: "drop" },
    );

    return { products, discount, shipping, orders, searches, couponChecks };
}
