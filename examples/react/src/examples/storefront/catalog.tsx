import { isAborted } from "@fragiola/command-bus-react";
import { useState } from "react";
import { actions, useTransition } from "./command";
import { money, type Product } from "./data";
import { styles } from "./styles";

function ProductRow({ product }: { product: Product }) {
    const { id, name, price, stock } = product;
    // tracked per product, so each row has its own "adding"
    const adding = useTransition(["cart.add", id]);

    return (
        <li aria-busy={adding} className={styles.product}>
            <span className={styles.name}>{name}</span>
            <span className={styles.stock}>
                {stock > 0 ? `${stock} left` : "Sold out"}
            </span>
            <span className={styles.price}>{money(price)}</span>
            <button
                type="button"
                aria-label={`Add ${name} to cart`}
                aria-busy={adding}
                className={styles.quiet}
                disabled={stock === 0}
                onClick={() =>
                    actions.cart.add(id, { transition: ["cart.add", id] })
                }
            >
                Add to cart
            </button>
        </li>
    );
}

export function Catalog({
    products,
    searches,
}: {
    products: Product[];
    searches: number;
}) {
    const [term, setTerm] = useState("");
    const [found, setFound] = useState<string[]>();
    const [superseded, setSuperseded] = useState(0);
    const searching = useTransition(["catalog.search"]);

    function search(next: string) {
        setTerm(next);
        // Every keystroke calls the command. A call replaced by a newer one rejects with
        // `superseded`: its results never render, and most never became a request at all.
        actions.catalog.search(next).then(setFound, (error) => {
            if (!isAborted(error)) throw error;
            setSuperseded((count) => count + 1);
        });
    }

    const shown = products.filter(({ id }) => !found || found.includes(id));

    return (
        <section data-testid="card" className={styles.catalog}>
            <header className={styles.header}>
                <h2 className={styles.title}>Products</h2>
                <p className={styles.counters}>
                    Requests sent{" "}
                    <output
                        aria-label="Requests sent"
                        className={styles.counter}
                    >
                        {searches}
                    </output>
                    Calls superseded{" "}
                    <output
                        aria-label="Calls superseded"
                        className={styles.counter}
                    >
                        {superseded}
                    </output>
                </p>
            </header>
            <input
                type="search"
                aria-label="Search products"
                aria-busy={searching}
                placeholder="Search products…"
                autoComplete="off"
                className={styles.input}
                value={term}
                onChange={(event) => search(event.target.value)}
            />
            <ul aria-label="Products" className={styles.products}>
                {shown.map((product) => (
                    <ProductRow key={product.id} product={product} />
                ))}
            </ul>
            {shown.length === 0 && (
                <p className={styles.hint}>Nothing matches “{term}”.</p>
            )}
        </section>
    );
}
