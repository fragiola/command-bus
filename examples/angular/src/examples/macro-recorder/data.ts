/** The canvas is SIZE by SIZE pixels. */
export const SIZE = 12;

export const INKS = ["ink", "red", "orange", "green", "purple"] as const;

export type Ink = (typeof INKS)[number];

export const INK_NAMES: Record<Ink, string> = {
    ink: "Ink",
    red: "Red",
    orange: "Orange",
    green: "Green",
    purple: "Purple",
};

/** What the pointer does to a pixel: paint it with an ink, or erase it. */
export type Tool = Ink | "eraser";

/** The canvas, row by row: the ink of each pixel, or null where it is empty. */
export type Pixels = readonly (Ink | null)[];

export const BLANK: Pixels = Array.from({ length: SIZE * SIZE }, () => null);

/** The canvas with one pixel changed. */
export function withPixel(pixels: Pixels, cell: number, ink: Ink | null) {
    return pixels.map((current, index) => (index === cell ? ink : current));
}

/** Where a pixel is, as a reader counts: "row, column", from 1. */
export function position(cell: number): string {
    return `${Math.floor(cell / SIZE) + 1}, ${(cell % SIZE) + 1}`;
}
