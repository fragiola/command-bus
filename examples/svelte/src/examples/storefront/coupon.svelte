<script lang="ts">
    import { actions, useTransition } from "./command";
    import { styles } from "./styles";

    let { discount, checks }: { discount?: number; checks: number } = $props();

    let code = $state("WELCOME10");
    let clicks = $state(0);
    const checking = useTransition(["coupon.check"]);
</script>

<div class={styles.block}>
    <div class={styles.row}>
        <input
            aria-label="Coupon code"
            autocomplete="off"
            class={styles.input}
            bind:value={code}
        />
        <button
            type="button"
            aria-busy={checking.current}
            class={styles.quiet}
            onclick={() => {
                clicks += 1;
                actions.coupon.check(code);
            }}
        >
            Apply coupon
        </button>
    </div>
    <p class={styles.line}>
        <output aria-label="Coupon status" class={styles.note}>
            {checking.current
                ? "Checking…"
                : discount === undefined
                  ? "No coupon applied"
                  : discount > 0
                    ? `${discount}% off`
                    : "Not a valid code"}
        </output>
        <span class={styles.counters}>
            Clicks
            <output aria-label="Coupon clicks" class={styles.counter}>
                {clicks}
            </output>
            Requests
            <output aria-label="Coupon requests" class={styles.counter}>
                {checks}
            </output>
        </span>
    </p>
</div>
