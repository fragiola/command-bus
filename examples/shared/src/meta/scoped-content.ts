import type { ExampleMeta } from "../meta-types";

export default {
    title: "Scoped content",
    description:
        "Two panels handle the same command, each under its own instanceId; the toolbar discovers the mounted panels and sends the message to one of them.",
    level: "basics",
    order: 2,
    features: ["ScopedAsyncAction", "instanceId", "meta", "useInstances"],
    docs: "/docs/concepts/scoped-actions",
} satisfies ExampleMeta;
