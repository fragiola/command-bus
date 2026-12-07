import {
    ChangeDetectionStrategy,
    Component,
    input,
    signal,
} from "@angular/core";
import { injectHandle } from "./command";
import { styles } from "./styles";

/** One panel is one instance of the `content` domain: same command, its own handler. */
@Component({
    selector: "example-panel",
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: { class: "contents" },
    template: `
        <section data-testid="card" [attr.aria-label]="label()" [class]="styles.card">
            <h2 [class]="styles.title">{{ label() }}</h2>
            <p [class]="styles.content">{{ content() }}</p>
        </section>
    `,
})
export class Panel {
    readonly panelId = input.required<string>();
    readonly label = input.required<string>();
    protected readonly styles = styles;
    protected readonly content = signal("Nothing yet");

    constructor() {
        // the options come from inputs: a getter, read once the inputs are set
        injectHandle(
            "content.show",
            (message) => this.content.set(message),
            () => ({
                instanceId: this.panelId(),
                // what `injectInstances` gives to whoever lists the instances
                meta: { label: this.label() },
            }),
        );
    }
}
