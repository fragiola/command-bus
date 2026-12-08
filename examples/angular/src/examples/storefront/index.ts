import { ChangeDetectionStrategy, Component } from "@angular/core";
import { Catalog } from "./catalog";
import { Checkout } from "./checkout";
import { injectShop } from "./inject-shop";
import { styles } from "./styles";

@Component({
    selector: "example-storefront",
    imports: [Catalog, Checkout],
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: { class: "contents" },
    template: `
        <div [class]="styles.root">
            <example-catalog [products]="shop.products()" [searches]="shop.searches()" />
            <example-checkout
                [products]="shop.products()"
                [discount]="shop.discount()"
                [shipping]="shop.shipping()"
                [orders]="shop.orders()"
                [couponChecks]="shop.couponChecks()"
            />
        </div>
    `,
})
export default class Storefront {
    protected readonly styles = styles;

    // Five commands, five policies, all declared in the shop's handle. The two panels below
    // only read the state and dispatch.
    protected readonly shop = injectShop();
}
