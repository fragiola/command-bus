import { useState } from "react";
import { useHandle } from "./command";
import { BLANK, type Pixels, type Tool, withPixel } from "./data";

/**
 * The canvas's handle: it owns the pixels and the brush. Its handlers are sync actions: a stroke
 * lands in the same frame as the pointer event, and they only ever apply their payload, which is
 * why dispatching the same commands again draws the same picture.
 */
export function useCanvas() {
    const [pixels, setPixels] = useState<Pixels>(BLANK);
    const [tool, setTool] = useState<Tool>("ink");

    useHandle(
        "pixel.paint",
        ({ cell, ink }) => setPixels((all) => withPixel(all, cell, ink)),
        { sync: true },
    );
    useHandle(
        "pixel.erase",
        ({ cell }) => setPixels((all) => withPixel(all, cell, null)),
        { sync: true },
    );
    useHandle(
        "canvas.fill",
        ({ ink }) => setPixels((all) => all.map(() => ink)),
        { sync: true },
    );
    useHandle("canvas.clear", () => setPixels(BLANK), { sync: true });
    useHandle("brush.pick", (next) => setTool(next), { sync: true });

    return { pixels, tool };
}
