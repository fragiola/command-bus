import {
    ChangeDetectionStrategy,
    Component,
    computed,
    signal,
} from "@angular/core";
import { colorOf } from "../_kit/color";
import { sleep } from "../_kit/sleep";
import { actions, injectHandle, injectTransition } from "./command";
import { styles } from "./styles";

@Component({
    selector: "example-color-picker",
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: { class: "contents" },
    template: `
        <div [class]="styles.root">
            <section data-testid="card" [class]="styles.card">
                <label [class]="styles.field">
                    <span [class]="styles.label">Hue</span>
                    <input
                        #slider
                        type="range"
                        min="0"
                        max="360"
                        [class]="styles.slider"
                        [value]="hue()"
                        (input)="change(slider.valueAsNumber)"
                    />
                </label>
                <div
                    data-testid="swatch"
                    [class]="styles.swatch"
                    [style.background-color]="color()"
                ></div>
                <dl [class]="styles.facts">
                    <dt [class]="styles.label">Preview</dt>
                    <dd>
                        <output aria-label="Preview" [class]="styles.value">{{ color() }}</output>
                    </dd>
                    <dt [class]="styles.label">Saved</dt>
                    <dd>
                        <output aria-label="Saved" [class]="styles.value">{{ saved() }}</output>
                    </dd>
                    <dt [class]="styles.label">Saves</dt>
                    <dd>
                        <output aria-label="Saves" [class]="styles.value">{{ saves() }}</output>
                    </dd>
                    <dt [class]="styles.label">Status</dt>
                    <dd>
                        <output aria-label="Status">{{ saving() ? "Saving…" : "Idle" }}</output>
                    </dd>
                </dl>
            </section>
        </div>
    `,
})
export default class ColorPicker {
    protected readonly styles = styles;
    protected readonly hue = signal(210);
    protected readonly color = computed(() => colorOf(this.hue()));
    protected readonly saved = signal("nothing yet");
    protected readonly saves = signal(0);
    protected readonly saving = injectTransition(["color.commit"]);

    constructor() {
        // Instant: a map lookup and this call, in the same task as the input event.
        injectHandle("color.preview", (next) => this.hue.set(next), {
            sync: true,
        });

        // Expensive: once, 300 ms after the drag pauses; a newer save aborts an older one.
        injectHandle(
            "color.commit",
            async (next, { signal }) => {
                await sleep(200, signal);
                this.saves.update((count) => count + 1);
                this.saved.set(colorOf(next));
                return colorOf(next);
            },
            { debounce: 300, concurrency: "latest" },
        );
    }

    protected change(next: number): void {
        actions.color.preview(next);
        // fire and forget: a call the bus supersedes stays silent
        actions.color.commit(next);
    }
}
