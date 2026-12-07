import type { ExampleMeta } from "../meta-types";

export default {
    title: "Color picker",
    description:
        "A slider that previews on every input event through a sync action and saves once, after the drag pauses, through a debounced async one.",
    level: "performance",
    order: 1,
    features: ["SyncAction", "sync: true", "debounce", "concurrency: latest"],
    docs: "/docs/guides/high-frequency-updates",
} satisfies ExampleMeta;
