import { ChangeDetectionStrategy, Component, input } from "@angular/core";
import { actions } from "./command";
import { FILTERS, type Filter } from "./data";
import { styles } from "./styles";

@Component({
    selector: "example-filters",
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: { class: "contents" },
    template: `
        <div role="group" aria-label="Show tasks" [class]="styles.filters">
            @for (option of filters; track option.id) {
                <button
                    type="button"
                    [attr.aria-pressed]="filter() === option.id"
                    [class]="styles.filter"
                    (click)="actions.filter.set(option.id)"
                >
                    {{ option.label }}
                </button>
            }
        </div>
    `,
})
export class Filters {
    readonly filter = input.required<Filter>();

    protected readonly styles = styles;
    protected readonly actions = actions;
    protected readonly filters = FILTERS;
}
