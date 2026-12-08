import { signal } from "@angular/core";
import { injectHandle } from "./command";
import { BLANK, type Pixels, type Tool, withPixel } from "./data";

/**
 * The canvas's handle: it owns the pixels and the brush. Its handlers are sync actions: a stroke
 * lands in the same frame as the pointer event, and they only ever apply their payload, which is
 * why dispatching the same commands again draws the same picture.
 */
export function injectCanvas() {
    const pixels = signal<Pixels>(BLANK);
    const tool = signal<Tool>("ink");

    injectHandle(
        "pixel.paint",
        ({ cell, ink }) => pixels.update((all) => withPixel(all, cell, ink)),
        { sync: true },
    );
    injectHandle(
        "pixel.erase",
        ({ cell }) => pixels.update((all) => withPixel(all, cell, null)),
        { sync: true },
    );
    injectHandle(
        "canvas.fill",
        ({ ink }) => pixels.update((all) => all.map(() => ink)),
        { sync: true },
    );
    injectHandle("canvas.clear", () => pixels.set(BLANK), { sync: true });
    injectHandle("brush.pick", (next) => tool.set(next), { sync: true });

    return { pixels: pixels.asReadonly(), tool: tool.asReadonly() };
}

export type CanvasHandle = ReturnType<typeof injectCanvas>;
