import { type AbortReason, isAborted } from "@fragiola/command-bus-react";
import { useState } from "react";
import { actions, command, useTransition } from "./command";
import { money, type Product } from "./data";
import { styles } from "./styles";

/** Runs `onAbort` when the bus stopped the call; any other error is a real one. */
function aborted(onAbort: (reason: AbortReason) => void) {
    return (error: unknown) => {
        if (!isAborted(error)) throw error;
        onAbort(error.reason);
    };
}

function Coupon({ discount, checks }: { discount?: number; checks: number }) {
    const [code, setCode] = useState("WELCOME10");
    const [clicks, setClicks] = useState(0);
    const checking = useTransition(["coupon.check"]);

    return (
        <div className={styles.block}>
            <div className={styles.row}>
                <input
                    aria-label="Coupon code"
                    autoComplete="off"
                    className={styles.input}
                    value={code}
                    onChange={(event) => setCode(event.target.value)}
                />
                <button
                    type="button"
                    aria-busy={checking}
                    className={styles.quiet}
                    onClick={() => {
                        setClicks(clicks + 1);
                        actions.coupon.check(code);
                    }}
                >
                    Apply coupon
                </button>
            </div>
            <p className={styles.line}>
                <output aria-label="Coupon status" className={styles.note}>
                    {checking
                        ? "Checking…"
                        : discount === undefined
                          ? "No coupon applied"
                          : discount > 0
                            ? `${discount}% off`
                            : "Not a valid code"}
                </output>
                <span className={styles.counters}>
                    Clicks{" "}
                    <output
                        aria-label="Coupon clicks"
                        className={styles.counter}
                    >
                        {clicks}
                    </output>
                    Requests{" "}
                    <output
                        aria-label="Coupon requests"
                        className={styles.counter}
                    >
                        {checks}
                    </output>
                </span>
            </p>
        </div>
    );
}

function Shipping({ shipping }: { shipping?: number }) {
    const [stopped, setStopped] = useState<string>();
    const estimating = useTransition(["shipping.estimate"]);

    function estimate() {
        setStopped(undefined);
        // the reason tells a timeout from a cancel
        actions.shipping
            .estimate()
            .catch(
                aborted((reason) =>
                    setStopped(
                        reason === "timeout" ? "Timed out" : "Cancelled",
                    ),
                ),
            );
    }

    return (
        <p className={styles.line}>
            Shipping
            <output
                aria-label="Shipping status"
                data-stopped={stopped ? "" : undefined}
                className={styles.note}
            >
                {estimating
                    ? "Asking the carrier…"
                    : (stopped ??
                      (shipping === undefined
                          ? "Not estimated"
                          : money(shipping)))}
            </output>
            {estimating ? (
                <button
                    type="button"
                    className={styles.quiet}
                    onClick={() => command.cancel("shipping.estimate")}
                >
                    Cancel
                </button>
            ) : (
                <button
                    type="button"
                    className={styles.quiet}
                    onClick={estimate}
                >
                    {stopped ? "Try again" : "Estimate"}
                </button>
            )}
        </p>
    );
}

export function Checkout({
    products,
    discount,
    shipping,
    orders,
    couponChecks,
}: {
    products: Product[];
    discount?: number;
    shipping?: number;
    orders: number;
    couponChecks: number;
}) {
    const [ignored, setIgnored] = useState(0);
    const placing = useTransition(["order.place"]);

    const lines = products.filter(({ inCart }) => inCart > 0);
    const subtotal = lines.reduce(
        (sum, { price, inCart }) => sum + price * inCart,
        0,
    );
    const saved = (subtotal * (discount ?? 0)) / 100;
    const total = subtotal - saved + (shipping ?? 0);

    return (
        <section data-testid="card" className={styles.checkout}>
            <h2 className={styles.title}>Cart</h2>
            <ul aria-label="Cart" className={styles.cart}>
                {lines.map(({ id, name, price, inCart }) => (
                    <li key={id} className={styles.line}>
                        <span className={styles.name}>
                            {name} × {inCart}
                        </span>
                        <span className={styles.price}>
                            {money(price * inCart)}
                        </span>
                    </li>
                ))}
            </ul>
            {lines.length === 0 && (
                <p className={styles.hint}>Your cart is empty.</p>
            )}

            <Coupon discount={discount} checks={couponChecks} />
            <Shipping shipping={shipping} />

            <p className={styles.total}>
                Total
                <output aria-label="Total">{money(total)}</output>
            </p>
            {/* Not disabled while it runs, on purpose: the bus is what refuses the second call. */}
            <button
                type="button"
                aria-busy={placing}
                className={styles.button}
                disabled={lines.length === 0}
                onClick={() =>
                    actions.order
                        .place()
                        .catch(aborted(() => setIgnored((count) => count + 1)))
                }
            >
                {placing ? "Placing order…" : "Place order"}
            </button>
            <p className={styles.counters}>
                Orders placed{" "}
                <output aria-label="Orders placed" className={styles.counter}>
                    {orders}
                </output>
                Clicks ignored{" "}
                <output aria-label="Clicks ignored" className={styles.counter}>
                    {ignored}
                </output>
            </p>
        </section>
    );
}
