import type { ExampleMeta } from "../meta-types";

export default {
    title: "Search as you type",
    description:
        "A debounced search that keeps only the latest request: earlier calls are superseded and their results never render.",
    level: "concurrency",
    order: 2,
    features: ["debounce", "concurrency: latest", "signal", "useTransition"],
    docs: "/docs/guides/search-as-you-type",
} satisfies ExampleMeta;
