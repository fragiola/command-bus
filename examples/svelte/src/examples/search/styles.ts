// How this example looks: one class string per part, read from the theme's --cb-* tokens and the
// Fragiola palette roles, so the five example themes restyle it without touching the markup.

export const styles = {
    root: "flex size-full min-h-0 flex-wrap content-start items-start gap-4 overflow-auto p-4 font-(family-name:--cb-font) text-(length:--cb-font-size) text-palette-contrast",
    card: "palette-raised flex min-w-56 flex-col gap-3 rounded-(--cb-card-radius) border-(length:--cb-card-border) border-(--cb-card-line) bg-(--cb-card-bg) p-(--cb-card-padding) text-palette-contrast shadow-(--cb-card-shadow)",
    title: "font-(--cb-title-weight)",
    row: "flex flex-wrap items-center gap-2",
    field: "flex flex-col gap-1",
    label: "text-palette-accent/85",
    input: "min-w-0 rounded-(--cb-control-radius) border-(length:--cb-card-border) border-(--cb-card-line) bg-palette-base px-2 py-1.5 text-palette-contrast focus-visible:outline-(length:--cb-focus-width) focus-visible:outline-offset-2 focus-visible:outline-(--cb-focus-line)",
    results:
        "flex min-h-24 flex-col gap-0.5 transition-opacity duration-(--cb-motion) aria-busy:opacity-50",
    stats: "flex gap-4 text-palette-accent/85",
};
