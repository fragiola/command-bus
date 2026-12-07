import { useState } from "react";
import { colorOf } from "../_kit/color";
import { sleep } from "../_kit/sleep";
import { actions, useHandle, useTransition } from "./command";
import { styles } from "./styles";

export default function ColorPicker() {
    const [hue, setHue] = useState(210);
    const [saved, setSaved] = useState("nothing yet");
    const [saves, setSaves] = useState(0);
    const saving = useTransition(["color.commit"]);

    // Instant: a map lookup and this call, in the same task as the input event.
    useHandle("color.preview", (next) => setHue(next), { sync: true });

    // Expensive: once, 300 ms after the drag pauses; a newer save aborts an older one.
    useHandle(
        "color.commit",
        async (next, { signal }) => {
            await sleep(200, signal);
            setSaves((count) => count + 1);
            setSaved(colorOf(next));
            return colorOf(next);
        },
        { debounce: 300, concurrency: "latest" },
    );

    function change(next: number) {
        actions.color.preview(next);
        // fire and forget: a call the bus supersedes stays silent
        actions.color.commit(next);
    }

    return (
        <div className={styles.root}>
            <section data-testid="card" className={styles.card}>
                <label className={styles.field}>
                    <span className={styles.label}>Hue</span>
                    <input
                        type="range"
                        min={0}
                        max={360}
                        className={styles.slider}
                        value={hue}
                        onChange={(event) => change(Number(event.target.value))}
                    />
                </label>
                <div
                    data-testid="swatch"
                    className={styles.swatch}
                    style={{ backgroundColor: colorOf(hue) }}
                />
                <dl className={styles.facts}>
                    <dt className={styles.label}>Preview</dt>
                    <dd>
                        <output aria-label="Preview" className={styles.value}>
                            {colorOf(hue)}
                        </output>
                    </dd>
                    <dt className={styles.label}>Saved</dt>
                    <dd>
                        <output aria-label="Saved" className={styles.value}>
                            {saved}
                        </output>
                    </dd>
                    <dt className={styles.label}>Saves</dt>
                    <dd>
                        <output aria-label="Saves" className={styles.value}>
                            {saves}
                        </output>
                    </dd>
                    <dt className={styles.label}>Status</dt>
                    <dd>
                        <output aria-label="Status">
                            {saving ? "Saving…" : "Idle"}
                        </output>
                    </dd>
                </dl>
            </section>
        </div>
    );
}
