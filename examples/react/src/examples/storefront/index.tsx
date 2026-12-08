import { Catalog } from "./catalog";
import { Checkout } from "./checkout";
import { styles } from "./styles";
import { useShop } from "./use-shop";

export default function Storefront() {
    // Five commands, five policies, all declared in the shop's handle. The two panels below
    // only read the state and dispatch.
    const shop = useShop();

    return (
        <div className={styles.root}>
            <Catalog products={shop.products} searches={shop.searches} />
            <Checkout
                products={shop.products}
                discount={shop.discount}
                shipping={shop.shipping}
                orders={shop.orders}
                couponChecks={shop.couponChecks}
            />
        </div>
    );
}
