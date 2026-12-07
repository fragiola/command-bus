import type { ExampleMeta } from "../meta-types";

export default {
    title: "Concurrency playground",
    description:
        "One card per policy: press Run twice and watch what each policy does with the second call while the first is still running.",
    level: "concurrency",
    order: 1,
    features: [
        "concurrency",
        "CommandAborted",
        "isAborted",
        "signal",
        "useTransition",
    ],
    docs: "/docs/concepts/concurrency",
    height: 560,
} satisfies ExampleMeta;
