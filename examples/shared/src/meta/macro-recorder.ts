import type { ExampleMeta } from "../meta-types";

export default {
    title: "Macro recorder",
    description:
        "A pixel editor where every stroke is a command, so one command.on listener can record a session, replay it by name and undo it: history is a few lines of app code over the bus.",
    level: "apps",
    order: 2,
    features: [
        "command.on",
        "command.dispatch",
        "SyncAction",
        "record and replay",
        "undo",
        "concurrency: drop",
        "command.cancel",
    ],
    docs: "/docs/concepts/events",
    height: 500,
} satisfies ExampleMeta;
