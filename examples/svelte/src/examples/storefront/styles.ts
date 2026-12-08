// How this example looks: one class string per part, read from the theme's --cb-* tokens and the
// Fragiola palette roles, so the five example themes restyle it without touching the markup.

const focus =
    "focus-visible:outline-(length:--cb-focus-width) focus-visible:outline-offset-2 focus-visible:outline-(--cb-focus-line)";
const control = `cursor-pointer rounded-(--cb-control-radius) border-(length:--cb-card-border) whitespace-nowrap transition-opacity duration-(--cb-motion) hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40 aria-busy:animate-pulse ${focus}`;
const card =
    "palette-raised flex flex-col gap-3 rounded-(--cb-card-radius) border-(length:--cb-card-border) border-(--cb-card-line) bg-(--cb-card-bg) p-(--cb-card-padding) text-palette-contrast shadow-(--cb-card-shadow)";

export const styles = {
    root: "flex size-full min-h-0 flex-wrap content-start items-start gap-4 overflow-auto p-4 font-(family-name:--cb-font) text-(length:--cb-font-size) text-palette-contrast",
    catalog: `${card} min-w-80 flex-[3]`,
    checkout: `${card} min-w-72 flex-[2]`,
    header: "flex flex-wrap items-center justify-between gap-2",
    title: "font-(--cb-title-weight)",
    hint: "text-palette-contrast/60",
    counters:
        "flex flex-wrap items-center gap-x-1.5 text-xs text-palette-contrast/60",
    counter:
        "mr-2 font-(--cb-title-weight) text-palette-contrast tabular-nums last:mr-0",

    input: `min-w-0 flex-1 rounded-(--cb-control-radius) border-(length:--cb-card-border) border-(--cb-card-line) bg-palette-base px-2.5 py-1.5 text-palette-contrast placeholder:text-palette-contrast/50 ${focus}`,
    button: `palette-blue ${control} border-palette-base bg-palette-base px-3 py-2 font-(--cb-title-weight) text-palette-contrast`,
    quiet: `${control} border-(--cb-card-line) bg-palette-soft px-2.5 py-1 text-palette-contrast`,

    products: "flex flex-col",
    product:
        "flex items-center gap-3 border-t-(length:--cb-card-border) border-(--cb-card-line) py-1.5 first:border-t-0 aria-busy:text-(--cb-busy)",
    name: "min-w-0 flex-1 truncate",
    stock: "text-xs text-palette-contrast/60 tabular-nums",
    price: "w-14 text-right tabular-nums",

    cart: "flex flex-col gap-1",
    block: "flex flex-col gap-1.5 border-t-(length:--cb-card-border) border-(--cb-card-line) pt-3",
    row: "flex items-center gap-2",
    line: "flex items-center justify-between gap-2",
    note: "mr-auto text-palette-contrast/70 data-stopped:text-(--cb-error)",
    total: "flex items-center justify-between border-t-(length:--cb-card-border) border-(--cb-card-line) pt-3 text-base font-(--cb-title-weight) tabular-nums",
};
