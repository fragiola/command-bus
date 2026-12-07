// How this example looks: one class string per part, read from the theme's --cb-* tokens and the
// Fragiola palette roles, so the five example themes restyle it without touching the markup.

export const styles = {
    root: "flex size-full min-h-0 flex-wrap content-start items-start gap-4 overflow-auto p-4 font-(family-name:--cb-font) text-(length:--cb-font-size) text-palette-contrast",
    card: "palette-raised flex min-w-56 flex-col gap-3 rounded-(--cb-card-radius) border-(length:--cb-card-border) border-(--cb-card-line) bg-(--cb-card-bg) p-(--cb-card-padding) text-palette-contrast shadow-(--cb-card-shadow)",
    title: "font-(--cb-title-weight)",
    row: "flex flex-wrap items-center gap-2",
    field: "flex flex-col gap-1",
    label: "text-palette-accent/85",
    slider: "w-56 cursor-pointer accent-(--cb-busy) focus-visible:outline-(length:--cb-focus-width) focus-visible:outline-offset-2 focus-visible:outline-(--cb-focus-line)",
    swatch: "h-16 rounded-(--cb-control-radius) border-(length:--cb-card-border) border-(--cb-card-line)",
    facts: "grid grid-cols-[auto_1fr] gap-x-3 gap-y-1",
    value: "font-mono tabular-nums",
};
