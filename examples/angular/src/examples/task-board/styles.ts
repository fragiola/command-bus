// How this example looks: one class string per part, read from the theme's --cb-* tokens and the
// Fragiola palette roles, so the five example themes restyle it without touching the markup.

const focus =
    "focus-visible:outline-(length:--cb-focus-width) focus-visible:outline-offset-2 focus-visible:outline-(--cb-focus-line)";
const control = `cursor-pointer rounded-(--cb-control-radius) border-(length:--cb-card-border) transition-opacity duration-(--cb-motion) hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40 aria-busy:animate-pulse ${focus}`;
const panel =
    "palette-raised flex min-h-0 flex-col rounded-(--cb-card-radius) border-(length:--cb-card-border) border-(--cb-card-line) bg-(--cb-card-bg) text-palette-contrast shadow-(--cb-card-shadow)";
const pill =
    "rounded-(--cb-control-radius) border-(length:--cb-card-border) border-palette-line bg-palette-soft px-1.5 text-xs text-palette-accent";

export const styles = {
    root: "relative flex size-full min-h-0 flex-col gap-3 overflow-auto p-4 font-(family-name:--cb-font) text-(length:--cb-font-size) text-palette-contrast",
    header: "flex flex-wrap items-center gap-2",
    heading: "mr-auto text-base font-(--cb-title-weight)",
    filters:
        "palette-raised flex rounded-(--cb-control-radius) border-(length:--cb-card-border) border-(--cb-card-line) bg-palette-soft p-0.5",
    filter: `cursor-pointer rounded-(--cb-control-radius) px-2.5 py-1 text-palette-contrast/70 transition-colors duration-(--cb-motion) hover:text-palette-contrast aria-pressed:bg-palette-base aria-pressed:font-(--cb-title-weight) aria-pressed:text-palette-contrast aria-pressed:shadow-(--cb-card-shadow) ${focus}`,
    button: `palette-blue ${control} border-palette-base bg-palette-base px-3 py-1.5 font-(--cb-title-weight) text-palette-contrast`,
    quiet: `palette-raised ${control} inline-flex items-center gap-2 border-(--cb-card-line) bg-palette-base px-2.5 py-1 text-palette-contrast`,
    teammate: `palette-purple ${control} border-palette-line bg-palette-soft px-2.5 py-1 font-(--cb-title-weight) text-palette-accent`,
    key: "rounded-(--cb-control-radius) border-(length:--cb-card-border) border-(--cb-card-line) bg-palette-soft px-1 font-mono text-[0.85em] text-palette-contrast/70",

    body: "grid min-h-0 flex-1 grid-cols-1 gap-3 md:grid-cols-[minmax(0,1fr)_17rem]",
    board: "flex min-h-0 min-w-0 flex-col gap-3",
    newTask: "flex gap-2",
    input: `palette-raised min-w-0 flex-1 rounded-(--cb-control-radius) border-(length:--cb-card-border) border-(--cb-card-line) bg-palette-base px-2.5 py-1.5 text-palette-contrast placeholder:text-palette-contrast/50 ${focus}`,
    columns: "grid min-h-64 flex-1 grid-cols-3 gap-3",

    column: `${panel} min-w-0 bg-palette-soft/60`,
    panelHeader:
        "flex items-center gap-2 border-b-(length:--cb-card-border) border-(--cb-card-line) px-3 py-2",
    title: "font-(--cb-title-weight)",
    count: "mr-auto text-palette-contrast/60 tabular-nums",
    tasks: "flex min-h-0 flex-1 flex-col gap-2 overflow-auto p-2",

    task: "flex flex-col gap-2 rounded-(--cb-control-radius) border-(length:--cb-card-border) border-(--cb-card-line) bg-(--cb-card-bg) p-2 transition-opacity duration-(--cb-motion) aria-busy:opacity-60 data-selected:border-(--cb-focus-line) data-selected:shadow-(--cb-card-shadow)",
    taskTitle: `cursor-pointer rounded-(--cb-control-radius) text-left leading-snug ${focus}`,
    taskFooter: "flex items-center gap-1.5",
    owner: {
        you: `palette-blue ${pill}`,
        sam: `palette-purple ${pill}`,
    },
    saving: "min-w-0 truncate text-xs text-(--cb-busy)",
    taskActions: "ml-auto flex shrink-0 gap-1",
    icon: `${control} size-6 border-(--cb-card-line) bg-palette-soft leading-none text-palette-contrast`,

    activity: `${panel} max-md:max-h-56`,
    log: "min-h-0 flex-1 overflow-auto p-2",
    hint: "p-1 text-palette-contrast/60",
    entries: "flex flex-col gap-1",
    entry: "grid grid-cols-[minmax(0,1fr)_auto] gap-x-2 rounded-(--cb-control-radius) bg-palette-soft px-2 py-1 font-mono text-xs",
    entryName: "truncate font-(--cb-title-weight)",
    entryStatus:
        "text-palette-contrast/70 data-[status=aborted]:text-(--cb-error) data-[status=done]:text-(--cb-ok) data-[status=failed]:text-(--cb-error) data-[status=running]:animate-pulse data-[status=running]:text-(--cb-busy)",
    entryPayload: "col-span-2 truncate text-palette-contrast/60",

    shortcuts:
        "flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-palette-contrast/70",
    shortcut: "flex items-center gap-1.5",

    scrim: "absolute inset-0 z-10 flex items-start justify-center bg-palette-base/70 p-4 pt-16",
    palette: `${panel} w-full max-w-md overflow-hidden`,
    paletteInput:
        "border-b-(length:--cb-card-border) border-(--cb-card-line) bg-transparent px-3 py-2.5 text-palette-contrast outline-none placeholder:text-palette-contrast/50",
    paletteList: "flex max-h-72 flex-col overflow-auto p-1",
    paletteItem:
        "flex cursor-pointer items-center gap-2 rounded-(--cb-control-radius) px-2 py-1.5 aria-disabled:cursor-not-allowed aria-disabled:opacity-40 aria-selected:bg-palette-soft",
    paletteLabel: "shrink-0 font-(--cb-title-weight)",
    paletteDetail: "min-w-0 flex-1 truncate text-palette-contrast/60",
};
