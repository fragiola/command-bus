export interface Product {
    id: string;
    name: string;
    price: number;
    /** how many the shop still has */
    stock: number;
    /** how many are in the cart */
    inCart: number;
}

export const PRODUCTS: Product[] = [
    { id: "beans", name: "Espresso beans", price: 14, stock: 5, inCart: 0 },
    { id: "grinder", name: "Hand grinder", price: 62, stock: 2, inCart: 0 },
    { id: "kettle", name: "Gooseneck kettle", price: 48, stock: 3, inCart: 0 },
    { id: "press", name: "French press", price: 29, stock: 4, inCart: 0 },
    { id: "filters", name: "Paper filters", price: 6, stock: 9, inCart: 0 },
    { id: "mug", name: "Stoneware mug", price: 18, stock: 6, inCart: 0 },
];

/** The ids of the products whose name contains the term, whatever its case. */
export function findProducts(term: string): string[] {
    const wanted = term.trim().toLowerCase();
    return PRODUCTS.filter(({ name }) =>
        name.toLowerCase().includes(wanted),
    ).map(({ id }) => id);
}

/** The coupons the shop accepts, and the percentage each takes off. */
const COUPONS: Record<string, number> = { WELCOME10: 10, COFFEE20: 20 };

/** The percentage a code takes off: 0 for a code the shop does not know. */
export function discountOf(code: string): number {
    return COUPONS[code.trim().toUpperCase()] ?? 0;
}

/** What the carrier charges, when it answers. */
export const SHIPPING = 4.9;

export function money(amount: number): string {
    return `$${amount.toFixed(2)}`;
}
