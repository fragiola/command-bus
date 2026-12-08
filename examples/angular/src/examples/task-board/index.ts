import {
    ChangeDetectionStrategy,
    Component,
    computed,
    signal,
} from "@angular/core";
import { Activity } from "./activity";
import { Column } from "./column";
import { COLUMNS } from "./data";
import { Filters } from "./filters";
import { injectBoard } from "./inject-board";
import { buildMenu } from "./menu";
import { NewTask } from "./new-task";
import { Palette } from "./palette";
import { runShortcut } from "./shortcuts";
import { styles } from "./styles";
import { nextMessage, receive } from "./teammate";

@Component({
    selector: "example-task-board",
    imports: [Activity, Column, Filters, NewTask, Palette],
    changeDetection: ChangeDetectionStrategy.OnPush,
    // Way in 3: the keyboard, wherever the focus is.
    host: { class: "contents", "(window:keydown)": "onKeyDown($event)" },
    template: `
        <div [class]="styles.root">
            <header [class]="styles.header">
                <h1 [class]="styles.heading">Sprint board</h1>
                <example-filters [filter]="board.filter()" />
                <button type="button" [class]="styles.quiet" (click)="paletteOpen.set(true)">
                    Commands <kbd [class]="styles.key">Ctrl K</kbd>
                </button>
                <!-- Way in 4: a message that arrives with a name, dispatched by name. -->
                <button type="button" [class]="styles.teammate" (click)="teammate()">
                    Teammate
                </button>
            </header>

            <div [class]="styles.body">
                <div [class]="styles.board">
                    <example-new-task />
                    <div [class]="styles.columns">
                        @for (column of columns(); track column.id) {
                            <example-column
                                [id]="column.id"
                                [title]="column.title"
                                [tasks]="column.tasks"
                                [selected]="board.selected()"
                            />
                        }
                    </div>
                </div>
                <example-activity />
            </div>

            <ul aria-label="Shortcuts" [class]="styles.shortcuts">
                @for (item of menu(); track item.id) {
                    @if (item.shortcut; as shortcut) {
                        <li [class]="styles.shortcut">
                            <kbd [class]="styles.key">{{ shortcut.hint }}</kbd>{{ item.hint }}
                        </li>
                    }
                }
            </ul>

            @if (paletteOpen()) {
                <example-palette [menu]="menu()" (closed)="paletteOpen.set(false)" />
            }
        </div>
    `,
})
export default class TaskBoard {
    protected readonly styles = styles;

    // The handlers and the state live in the board's handle; from here on, the app only reads
    // and dispatches.
    protected readonly board = injectBoard();
    protected readonly paletteOpen = signal(false);
    private turn = 0;

    // One menu for the palette and the shortcuts (ways in 2 and 3).
    protected readonly menu = computed(() =>
        buildMenu(this.board.selected(), this.board.filter()),
    );

    /** Each column with the tasks the filter shows in it. */
    protected readonly columns = computed(() => {
        const filter = this.board.filter();
        const shown = this.board
            .tasks()
            .filter((task) => filter === "all" || task.owner === filter);
        return COLUMNS.map((column) => ({
            ...column,
            tasks: shown.filter((task) => task.column === column.id),
        }));
    });

    protected onKeyDown(event: KeyboardEvent): void {
        runShortcut(event, this.menu(), {
            paused: this.paletteOpen(),
            onPalette: () => this.paletteOpen.update((open) => !open),
        });
    }

    protected teammate(): void {
        receive(nextMessage(this.board.tasks(), this.turn++));
    }
}
