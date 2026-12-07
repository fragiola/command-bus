import { expect, test } from "@playwright/test";
import { openExample } from "../helpers";

test("the preview follows every change, the save happens once", async ({
    page,
}) => {
    await openExample(page, "color-picker");
    const hue = page.getByRole("slider", { name: "Hue" });
    const preview = page.getByRole("status", { name: "Preview" });
    const saved = page.getByRole("status", { name: "Saved" });
    const saves = page.getByRole("status", { name: "Saves" });

    await expect(preview).toHaveText("hsl(210 80% 50%)");
    await expect(saves).toHaveText("0");

    await hue.focus();
    for (let step = 1; step <= 5; step++) {
        await page.keyboard.press("ArrowRight");
        // the sync action applied it in the same task as the input event
        await expect(preview).toHaveText(`hsl(${210 + step} 80% 50%)`);
    }

    await expect(saved).toHaveText("hsl(215 80% 50%)");
    await expect(saves).toHaveText("1");
    await expect(page.getByTestId("swatch")).toHaveCSS(
        "background-color",
        /^(rgb|hsl|color|oklch)/,
    );
});
