import { ChangeDetectionStrategy, Component, signal } from "@angular/core";
import { actions, injectTransition } from "./command";
import { styles } from "./styles";

@Component({
    selector: "example-new-task",
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: { class: "contents" },
    template: `
        <form [class]="styles.newTask" (submit)="submit($event)">
            <input
                #box
                aria-label="New task"
                placeholder="Add a task…"
                autocomplete="off"
                [class]="styles.input"
                [value]="title()"
                (input)="title.set(box.value)"
            />
            <button type="submit" [attr.aria-busy]="adding()" [class]="styles.button">
                Add task
            </button>
        </form>
    `,
})
export class NewTask {
    protected readonly styles = styles;
    protected readonly title = signal("");
    protected readonly adding = injectTransition(["task.add"]);

    protected submit(event: Event): void {
        event.preventDefault();
        const title = this.title().trim();
        if (!title) return;
        actions.task.add({ title, owner: "you" });
        this.title.set("");
    }
}
