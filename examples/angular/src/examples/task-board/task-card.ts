import {
    ChangeDetectionStrategy,
    Component,
    computed,
    input,
} from "@angular/core";
import { actions, injectTransition, taskKey } from "./command";
import { type ColumnId, neighbour, OWNERS, type Task } from "./data";
import { styles } from "./styles";

@Component({
    selector: "example-task-card",
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: { class: "contents" },
    template: `
        <li
            [attr.aria-busy]="saving()"
            [attr.data-selected]="selected() ? '' : null"
            [class]="styles.task"
        >
            <button
                type="button"
                [attr.aria-pressed]="selected()"
                [class]="styles.taskTitle"
                (click)="actions.task.select(task().id)"
            >
                {{ task().title }}
            </button>
            <div [class]="styles.taskFooter">
                <span [class]="styles.owner[task().owner]">{{ owners[task().owner] }}</span>
                @if (saving()) {
                    <span [class]="styles.saving">Saving…</span>
                }
                <span [class]="styles.taskActions">
                    <button
                        type="button"
                        [attr.aria-label]="'Move ' + task().title + ' back'"
                        [class]="styles.icon"
                        [disabled]="!back()"
                        (click)="move(back()?.id)"
                    >
                        ←
                    </button>
                    <button
                        type="button"
                        [attr.aria-label]="'Move ' + task().title + ' forward'"
                        [class]="styles.icon"
                        [disabled]="!forward()"
                        (click)="move(forward()?.id)"
                    >
                        →
                    </button>
                    <button
                        type="button"
                        [attr.aria-label]="'Remove ' + task().title"
                        [class]="styles.icon"
                        (click)="remove()"
                    >
                        ×
                    </button>
                </span>
            </div>
        </li>
    `,
})
export class TaskCard {
    readonly task = input.required<Task>();
    readonly selected = input.required<boolean>();

    protected readonly styles = styles;
    protected readonly actions = actions;
    protected readonly owners = OWNERS;

    // true while any call tracked under this task's key is waiting or running
    protected readonly saving = injectTransition(() => taskKey(this.task().id));

    protected readonly back = computed(() => neighbour(this.task().column, -1));
    protected readonly forward = computed(() =>
        neighbour(this.task().column, 1),
    );

    protected move(to: ColumnId | undefined): void {
        const { id } = this.task();
        if (to) actions.task.move({ id, to }, { transition: taskKey(id) });
    }

    protected remove(): void {
        const { id } = this.task();
        actions.task.remove({ id }, { transition: taskKey(id) });
    }
}
