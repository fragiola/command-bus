// How this example looks: one class string per part, read from the theme's --cb-* tokens and the
// Fragiola palette roles, so the five example themes restyle it without touching the markup.

const card =
    "palette-raised rounded-(--cb-card-radius) border-(length:--cb-card-border) border-(--cb-card-line) bg-(--cb-card-bg) text-palette-contrast shadow-(--cb-card-shadow)";
const note =
    "absolute top-0 left-0 flex cursor-grab touch-none flex-col justify-between rounded-(--cb-control-radius) border-(length:--cb-card-border) border-palette-line bg-palette-soft p-2.5 text-left text-palette-accent shadow-(--cb-card-shadow) select-none focus-visible:outline-(length:--cb-focus-width) focus-visible:outline-offset-2 focus-visible:outline-(--cb-focus-line) active:cursor-grabbing data-top:z-10";

export const styles = {
    root: "flex size-full min-h-0 flex-col gap-3 overflow-hidden p-4 font-(family-name:--cb-font) text-(length:--cb-font-size) text-palette-contrast",
    bar: `${card} flex shrink-0 flex-wrap items-center gap-x-3 gap-y-1 p-(--cb-card-padding)`,
    title: "font-(--cb-title-weight)",
    status: "mr-auto text-palette-contrast/60 data-running:animate-pulse data-running:text-(--cb-busy)",
    counters: "flex items-center gap-x-1.5 text-palette-contrast/60",
    counter:
        "mr-2 font-(--cb-title-weight) text-palette-contrast tabular-nums last:mr-0",
    board: `${card} relative min-h-0 flex-1 overflow-hidden bg-palette-soft/50`,
    hint: "pointer-events-none absolute right-3 bottom-2 text-xs text-palette-contrast/50",
    note: {
        orange: `palette-orange ${note}`,
        green: `palette-green ${note}`,
        purple: `palette-purple ${note}`,
        blue: `palette-blue ${note}`,
    },
    text: "font-(--cb-title-weight) leading-snug",
    place: "text-xs tabular-nums opacity-70",
};
