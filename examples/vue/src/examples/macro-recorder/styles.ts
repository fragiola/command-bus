// How this example looks: one class string per part, read from the theme's --cb-* tokens and the
// Fragiola palette roles, so the five example themes restyle it without touching the markup.

import type { Ink } from "./data";

const focus =
    "focus-visible:outline-(length:--cb-focus-width) focus-visible:outline-offset-2 focus-visible:outline-(--cb-focus-line)";
const control = `cursor-pointer rounded-(--cb-control-radius) border-(length:--cb-card-border) transition-opacity duration-(--cb-motion) hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40 ${focus}`;
const card =
    "palette-raised flex flex-col gap-3 rounded-(--cb-card-radius) border-(length:--cb-card-border) border-(--cb-card-line) bg-(--cb-card-bg) p-(--cb-card-padding) text-palette-contrast shadow-(--cb-card-shadow)";

/** The colour of each ink: a palette's own colour, so every theme has its five. */
const inks: Record<Ink, string> = {
    ink: "bg-palette-contrast",
    red: "palette-danger bg-palette-base",
    orange: "palette-orange bg-palette-base",
    green: "palette-green bg-palette-base",
    purple: "palette-purple bg-palette-base",
};

export const styles = {
    root: "flex size-full min-h-0 flex-wrap content-start items-start gap-4 overflow-auto p-4 font-(family-name:--cb-font) text-(length:--cb-font-size) text-palette-contrast",
    card,
    macro: `${card} max-h-full min-h-0 min-w-64 flex-1`,
    header: "flex items-center justify-between gap-2",
    title: "font-(--cb-title-weight)",
    row: "flex flex-wrap items-center gap-2",
    hint: "text-palette-contrast/60",

    toolbar: "flex flex-wrap items-center gap-2",
    brushes: "mr-auto flex items-center gap-1.5",
    swatch: (ink: Ink) =>
        `${inks[ink]} size-6 cursor-pointer rounded-(--cb-control-radius) border-(length:--cb-card-border) border-(--cb-card-line) aria-checked:outline-(length:--cb-focus-width) aria-checked:outline-offset-2 aria-checked:outline-(--cb-focus-line) ${focus}`,
    eraser: `${control} border-(--cb-card-line) bg-palette-soft px-2 py-0.5 text-palette-contrast aria-checked:outline-(length:--cb-focus-width) aria-checked:outline-offset-2 aria-checked:outline-(--cb-focus-line)`,
    quiet: `${control} border-(--cb-card-line) bg-palette-soft px-3 py-1 text-palette-contrast`,
    button: `palette-blue ${control} border-palette-base bg-palette-base px-3 py-1 font-(--cb-title-weight) text-palette-contrast`,
    record: `palette-danger ${control} border-palette-base bg-palette-base px-3 py-1 font-(--cb-title-weight) text-palette-contrast`,
    stop: `palette-danger ${control} border-palette-line bg-palette-soft px-3 py-1 font-(--cb-title-weight) text-palette-accent`,

    grid: "grid w-max touch-none grid-cols-12 gap-px self-center overflow-hidden rounded-(--cb-control-radius) border-(length:--cb-card-border) border-(--cb-card-line) bg-(--cb-card-line) select-none",
    pixel: (ink: Ink | null) =>
        `${ink ? inks[ink] : "bg-palette-soft"} size-7 cursor-crosshair focus-visible:relative focus-visible:outline-(length:--cb-focus-width) focus-visible:outline-(--cb-focus-line)`,

    status: "text-palette-contrast/60 data-[status=Recording]:animate-pulse data-[status=Recording]:text-(--cb-error) data-[status=Replaying]:text-(--cb-busy)",
    steps: "flex min-h-0 flex-1 flex-col gap-1 overflow-auto font-mono text-xs",
    step: "flex items-center gap-2 rounded-(--cb-control-radius) bg-palette-soft px-2 py-1 aria-[current=step]:outline-(length:--cb-focus-width) aria-[current=step]:-outline-offset-2 aria-[current=step]:outline-(--cb-busy)",
    stepNumber: "w-5 text-right text-palette-contrast/50 tabular-nums",
    stepName: "font-(--cb-title-weight)",
    stepDetail: "ml-auto text-palette-contrast/70",
};
