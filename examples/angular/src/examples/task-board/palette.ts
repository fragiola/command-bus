import {
    afterNextRender,
    ChangeDetectionStrategy,
    Component,
    computed,
    DestroyRef,
    type ElementRef,
    inject,
    input,
    output,
    signal,
    viewChild,
} from "@angular/core";
import type { MenuItem } from "./menu";
import { styles } from "./styles";

/**
 * The command palette: a filter and the menu. It owns no command: choosing an entry runs it, and
 * the entry dispatches.
 */
@Component({
    selector: "example-palette",
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: { class: "contents" },
    template: `
        <div #scrim [class]="styles.scrim" (pointerdown)="$event.target === scrim && closed.emit()">
            <div
                role="dialog"
                aria-modal="true"
                aria-label="Command palette"
                [class]="styles.palette"
            >
                <input
                    #filter
                    role="combobox"
                    aria-label="Search commands"
                    aria-expanded="true"
                    aria-controls="palette-commands"
                    [attr.aria-activedescendant]="activeId()"
                    autocomplete="off"
                    placeholder="Type a command…"
                    [class]="styles.paletteInput"
                    [value]="query()"
                    (input)="search(filter.value)"
                    (keydown)="onKeyDown($event)"
                />
                <div
                    id="palette-commands"
                    role="listbox"
                    aria-label="Commands"
                    [class]="styles.paletteList"
                >
                    @for (item of matches(); track item.id) {
                        <!-- the keyboard stays in the filter, which runs the active option -->
                        <div
                            [id]="'palette-' + item.id"
                            role="option"
                            tabindex="-1"
                            [attr.aria-selected]="$index === active()"
                            [attr.aria-disabled]="item.disabled"
                            [class]="styles.paletteItem"
                            (pointermove)="active.set($index)"
                            (click)="run(item)"
                        >
                            <span [class]="styles.paletteLabel">{{ item.label }}</span>
                            <span [class]="styles.paletteDetail">{{ item.detail }}</span>
                            @if (item.shortcut; as shortcut) {
                                <kbd [class]="styles.key">{{ shortcut.hint }}</kbd>
                            }
                        </div>
                    } @empty {
                        <p [class]="styles.hint">No command matches.</p>
                    }
                </div>
            </div>
        </div>
    `,
})
export class Palette {
    readonly menu = input.required<MenuItem[]>();
    readonly closed = output<void>();

    protected readonly styles = styles;
    protected readonly query = signal("");
    protected readonly active = signal(0);
    private readonly filter =
        viewChild.required<ElementRef<HTMLInputElement>>("filter");

    protected readonly matches = computed(() => {
        const wanted = this.query().trim().toLowerCase();
        return this.menu().filter(({ label, detail = "" }) =>
            `${label} ${detail}`.toLowerCase().includes(wanted),
        );
    });

    protected readonly activeId = computed(() => {
        const item = this.matches()[this.active()];
        return item && `palette-${item.id}`;
    });

    constructor() {
        // Focus goes to the filter, and back to where it was when the palette closes.
        const destroyRef = inject(DestroyRef);
        afterNextRender(() => {
            const previous = document.activeElement;
            this.filter().nativeElement.focus();
            destroyRef.onDestroy(() => {
                if (previous instanceof HTMLElement) previous.focus();
            });
        });
    }

    protected search(query: string): void {
        this.query.set(query);
        this.active.set(0);
    }

    protected run(item: MenuItem | undefined): void {
        if (!item || item.disabled) return;
        this.closed.emit();
        item.run();
    }

    protected onKeyDown(event: KeyboardEvent): void {
        const active = this.active();
        const last = this.matches().length - 1;
        if (event.key === "ArrowDown")
            this.active.set(active >= last ? 0 : active + 1);
        else if (event.key === "ArrowUp")
            this.active.set(active <= 0 ? last : active - 1);
        else if (event.key === "Enter") this.run(this.matches()[active]);
        else if (event.key === "Escape") this.closed.emit();
        // Tab stays here: the palette is modal while it is open
        else if (event.key !== "Tab") return;
        event.preventDefault();
    }
}
