import type { ExampleMeta } from "../meta-types";

export default {
    title: "Task board",
    description:
        "One bus, four ways in: buttons, a command palette, keyboard shortcuts and a teammate's remote message all send the same commands, and an activity log fed by command.on shows every one of them.",
    level: "apps",
    order: 1,
    features: [
        "one Actions interface",
        "command.dispatch",
        "command.on",
        "command.cancel",
        "concurrency: queue",
        "lane",
        "transition key",
        "SyncAction",
    ],
    docs: "/docs/guides/organizing-handles",
    height: 640,
} satisfies ExampleMeta;
