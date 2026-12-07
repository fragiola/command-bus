import type { ExampleMeta } from "../meta-types";

export default {
    title: "Counter",
    description:
        "Three commands behind one actions object: buttons dispatch, a handler owns the state, and a transition disables Reset while it runs.",
    level: "basics",
    order: 1,
    features: [
        "createCommand",
        "useHandle",
        "useTransition",
        "AsyncAction",
        "concurrency: drop",
    ],
    docs: "/docs/getting-started/first-command",
} satisfies ExampleMeta;
