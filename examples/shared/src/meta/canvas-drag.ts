import type { ExampleMeta } from "../meta-types";

export default {
    title: "Canvas drag",
    description:
        "Sticky notes dragged at 60 fps beside a request: note.move is a sync action that lands in the same frame as the pointer, and board.save is a debounced async one that turns hundreds of moves into one save.",
    level: "performance",
    order: 1,
    features: [
        "SyncAction",
        "sync: true",
        "debounce",
        "concurrency: queue-latest",
        "useTransition",
    ],
    docs: "/docs/guides/high-frequency-updates",
    height: 440,
} satisfies ExampleMeta;
