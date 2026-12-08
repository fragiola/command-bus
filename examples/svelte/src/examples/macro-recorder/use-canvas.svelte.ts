import { useHandle } from "./command";
import { BLANK, type Ink, type Tool } from "./data";

/**
 * The canvas's handle: it owns the pixels and the brush. Its handlers are sync actions: a stroke
 * lands in the same frame as the pointer event, and they only ever apply their payload, which is
 * why dispatching the same commands again draws the same picture.
 */
export function useCanvas() {
    // deeply reactive: painting one pixel updates that pixel alone
    const pixels = $state<(Ink | null)[]>([...BLANK]);
    let tool = $state<Tool>("ink");

    useHandle(
        "pixel.paint",
        ({ cell, ink }) => {
            pixels[cell] = ink;
        },
        { sync: true },
    );
    useHandle(
        "pixel.erase",
        ({ cell }) => {
            pixels[cell] = null;
        },
        { sync: true },
    );
    useHandle(
        "canvas.fill",
        ({ ink }) => {
            pixels.fill(ink);
        },
        { sync: true },
    );
    useHandle(
        "canvas.clear",
        () => {
            pixels.fill(null);
        },
        { sync: true },
    );
    useHandle(
        "brush.pick",
        (next) => {
            tool = next;
        },
        { sync: true },
    );

    // read through getters: the state stays reactive where it is used
    return {
        get pixels() {
            return pixels;
        },
        get tool() {
            return tool;
        },
    };
}
