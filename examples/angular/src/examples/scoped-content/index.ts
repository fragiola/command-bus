import { ChangeDetectionStrategy, Component, signal } from "@angular/core";
import { actions, injectInstances } from "./command";
import { Panel } from "./panel";
import { styles } from "./styles";

@Component({
    selector: "example-scoped-content",
    imports: [Panel],
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: { class: "contents" },
    template: `
        <div [class]="styles.root">
            <div data-testid="card" [class]="styles.card">
                <label [class]="styles.field">
                    <span [class]="styles.label">Message</span>
                    <input
                        #box
                        type="text"
                        [class]="styles.input"
                        [value]="message()"
                        (input)="message.set(box.value)"
                    />
                </label>
                <label [class]="styles.check">
                    <input
                        #right
                        type="checkbox"
                        [checked]="rightMounted()"
                        (change)="rightMounted.set(right.checked)"
                    />
                    Right panel
                </label>
                <div [class]="styles.row">
                    @for (panel of panels(); track panel.id) {
                        <button type="button" [class]="styles.button" (click)="show(panel.id)">
                            Show in {{ panel.label }}
                        </button>
                    }
                </div>
            </div>
            <example-panel panelId="left" label="Left panel" />
            @if (rightMounted()) {
                <example-panel panelId="right" label="Right panel" />
            }
        </div>
    `,
})
export default class ScopedContent {
    protected readonly styles = styles;
    protected readonly message = signal("");
    protected readonly rightMounted = signal(true);

    // The panels mounted right now: the toolbar never keeps its own list.
    protected readonly panels = injectInstances("content");

    protected show(instanceId: string): void {
        actions.content.show(this.message(), { instanceId });
    }
}
