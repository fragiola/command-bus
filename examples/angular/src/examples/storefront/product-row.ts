import { ChangeDetectionStrategy, Component, input } from "@angular/core";
import { actions, injectTransition } from "./command";
import { money, type Product } from "./data";
import { styles } from "./styles";

@Component({
    selector: "example-product-row",
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: { class: "contents" },
    template: `
        <li [attr.aria-busy]="adding()" [class]="styles.product">
            <span [class]="styles.name">{{ product().name }}</span>
            <span [class]="styles.stock">{{
                product().stock > 0 ? product().stock + " left" : "Sold out"
            }}</span>
            <span [class]="styles.price">{{ money(product().price) }}</span>
            <button
                type="button"
                [attr.aria-label]="'Add ' + product().name + ' to cart'"
                [attr.aria-busy]="adding()"
                [class]="styles.quiet"
                [disabled]="product().stock === 0"
                (click)="add()"
            >
                Add to cart
            </button>
        </li>
    `,
})
export class ProductRow {
    readonly product = input.required<Product>();

    protected readonly styles = styles;
    protected readonly money = money;

    // tracked per product, so each row has its own "adding"
    protected readonly adding = injectTransition(() => [
        "cart.add",
        this.product().id,
    ]);

    protected add(): void {
        const { id } = this.product();
        actions.cart.add(id, { transition: ["cart.add", id] });
    }
}
