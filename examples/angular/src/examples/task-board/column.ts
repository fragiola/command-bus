import { ChangeDetectionStrategy, Component, input } from "@angular/core";
import { actions, injectTransition } from "./command";
import type { ColumnId, Task } from "./data";
import { styles } from "./styles";
import { TaskCard } from "./task-card";

@Component({
    selector: "example-column",
    imports: [TaskCard],
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: { class: "contents" },
    template: `
        <section data-testid="card" [class]="styles.column">
            <header [class]="styles.panelHeader">
                <h2 [class]="styles.title">{{ title() }}</h2>
                <span [class]="styles.count">{{ tasks().length }}</span>
                @if (id() === "done") {
                    <button
                        type="button"
                        aria-label="Clear done tasks"
                        [attr.aria-busy]="clearing()"
                        [class]="styles.quiet"
                        (click)="actions.board.clear()"
                    >
                        Clear
                    </button>
                }
            </header>
            <ul [attr.aria-label]="title()" [class]="styles.tasks">
                @for (task of tasks(); track task.id) {
                    <example-task-card [task]="task" [selected]="task.id === selected()?.id" />
                }
            </ul>
        </section>
    `,
})
export class Column {
    readonly id = input.required<ColumnId>();
    readonly title = input.required<string>();
    readonly tasks = input.required<Task[]>();
    readonly selected = input<Task>();

    protected readonly styles = styles;
    protected readonly actions = actions;
    protected readonly clearing = injectTransition(["board.clear"]);
}
