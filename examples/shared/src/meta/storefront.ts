import type { ExampleMeta } from "../meta-types";

export default {
    title: "Storefront",
    description:
        "A small shop where every command has the policy that fits it: a debounced search that keeps the latest request, a cart queue per product, a shared coupon check, a shipping estimate that times out or is cancelled, and an order a double click cannot place twice.",
    level: "concurrency",
    order: 2,
    features: [
        "debounce",
        "concurrency: latest",
        "concurrency: queue",
        "lane",
        "concurrency: share",
        "timeout",
        "command.cancel",
        "concurrency: drop",
        "isAborted",
    ],
    docs: "/docs/concepts/concurrency",
    height: 440,
} satisfies ExampleMeta;
