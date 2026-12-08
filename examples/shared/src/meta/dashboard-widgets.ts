import type { ExampleMeta } from "../meta-types";

export default {
    title: "Dashboard widgets",
    description:
        "One command, many instances: every widget handles widget.refresh under its own instanceId, with its own spinner, its own latest lane and its own cancel, while a toolbar that keeps no list discovers the mounted widgets on the bus.",
    level: "basics",
    order: 2,
    features: [
        "ScopedAsyncAction",
        "instanceId",
        "meta",
        "useInstances",
        "useTransition",
        "concurrency: latest",
        "command.cancel",
    ],
    docs: "/docs/concepts/scoped-actions",
    height: 500,
} satisfies ExampleMeta;
