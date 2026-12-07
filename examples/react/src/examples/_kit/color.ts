/** The CSS colour of a hue (0 to 360), at a fixed saturation and lightness. */
export function colorOf(hue: number): string {
    return `hsl(${hue} 80% 50%)`;
}
