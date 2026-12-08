// How this example looks: one class string per part, read from the theme's --cb-* tokens and the
// Fragiola palette roles, so the five example themes restyle it without touching the markup.

const focus =
    "focus-visible:outline-(length:--cb-focus-width) focus-visible:outline-offset-2 focus-visible:outline-(--cb-focus-line)";
const control = `cursor-pointer rounded-(--cb-control-radius) border-(length:--cb-card-border) transition-opacity duration-(--cb-motion) hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40 ${focus}`;
const card =
    "palette-raised flex flex-col rounded-(--cb-card-radius) border-(length:--cb-card-border) border-(--cb-card-line) bg-(--cb-card-bg) p-(--cb-card-padding) text-palette-contrast shadow-(--cb-card-shadow)";

export const styles = {
    root: "flex size-full min-h-0 flex-col gap-3 overflow-auto p-4 font-(family-name:--cb-font) text-(length:--cb-font-size) text-palette-contrast",

    toolbar: `${card} shrink-0 gap-2`,
    row: "flex flex-wrap items-center gap-2",
    heading: "text-base font-(--cb-title-weight)",
    count: "mr-auto text-palette-contrast/60 tabular-nums",
    label: "text-palette-contrast/60",
    labelEnd: "ml-auto text-palette-contrast/60",
    button: `palette-blue ${control} border-palette-base bg-palette-base px-3 py-1 font-(--cb-title-weight) text-palette-contrast`,
    quiet: `${control} border-(--cb-card-line) bg-palette-soft px-3 py-1 text-palette-contrast`,
    chip: `palette-blue ${control} border-palette-line bg-palette-soft px-2 py-0.5 text-palette-accent`,
    add: `${control} border-dashed border-(--cb-card-line) px-2 py-0.5 text-palette-contrast/80`,
    icon: `${control} size-6 border-transparent leading-none text-palette-contrast/60`,

    grid: "grid grid-cols-[repeat(auto-fill,minmax(12.5rem,1fr))] gap-3",
    widget: `${card} gap-2`,
    widgetHeader: "flex items-center justify-between gap-2",
    title: "font-(--cb-title-weight) text-palette-contrast/70",
    reading: "flex items-baseline gap-2",
    value: "text-2xl font-(--cb-title-weight) tabular-nums",
    change: "text-xs text-(--cb-error) tabular-nums data-good:text-(--cb-ok)",
    chart: "palette-blue flex h-10 items-end gap-1 transition-opacity duration-(--cb-motion) in-aria-busy:animate-pulse in-aria-busy:opacity-50",
    bar: "flex-1 rounded-t-(--cb-control-radius) bg-palette-line last:bg-palette-base",
    widgetFooter: "flex items-center justify-between gap-2",
    status: "text-palette-contrast/60 tabular-nums data-running:text-(--cb-busy)",
};
