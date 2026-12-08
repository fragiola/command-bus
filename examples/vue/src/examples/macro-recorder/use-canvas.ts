import { ref, shallowRef } from "vue";
import { useHandle } from "./command";
import { BLANK, type Pixels, type Tool, withPixel } from "./data";

/**
 * The canvas's handle: it owns the pixels and the brush. Its handlers are sync actions: a stroke
 * lands in the same frame as the pointer event, and they only ever apply their payload, which is
 * why dispatching the same commands again draws the same picture.
 */
export function useCanvas() {
    const pixels = shallowRef<Pixels>(BLANK);
    const tool = ref<Tool>("ink");

    useHandle(
        "pixel.paint",
        ({ cell, ink }) => {
            pixels.value = withPixel(pixels.value, cell, ink);
        },
        { sync: true },
    );
    useHandle(
        "pixel.erase",
        ({ cell }) => {
            pixels.value = withPixel(pixels.value, cell, null);
        },
        { sync: true },
    );
    useHandle(
        "canvas.fill",
        ({ ink }) => {
            pixels.value = pixels.value.map(() => ink);
        },
        { sync: true },
    );
    useHandle(
        "canvas.clear",
        () => {
            pixels.value = BLANK;
        },
        { sync: true },
    );
    useHandle(
        "brush.pick",
        (next) => {
            tool.value = next;
        },
        { sync: true },
    );

    return { pixels, tool };
}
