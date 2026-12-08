<script lang="ts">
    import { aborted } from "./aborted";
    import { actions, command, useTransition } from "./command";
    import { money } from "./data";
    import { styles } from "./styles";

    let { shipping }: { shipping?: number } = $props();

    let stopped = $state<string>();
    const estimating = useTransition(["shipping.estimate"]);

    function estimate() {
        stopped = undefined;
        // the reason tells a timeout from a cancel
        actions.shipping.estimate().catch(
            aborted((reason) => {
                stopped = reason === "timeout" ? "Timed out" : "Cancelled";
            }),
        );
    }
</script>

<p class={styles.line}>
    Shipping
    <output
        aria-label="Shipping status"
        data-stopped={stopped ? "" : undefined}
        class={styles.note}
    >
        {estimating.current
            ? "Asking the carrier…"
            : (stopped ??
              (shipping === undefined ? "Not estimated" : money(shipping)))}
    </output>
    {#if estimating.current}
        <button
            type="button"
            class={styles.quiet}
            onclick={() => command.cancel("shipping.estimate")}
        >
            Cancel
        </button>
    {:else}
        <button type="button" class={styles.quiet} onclick={estimate}>
            {stopped ? "Try again" : "Estimate"}
        </button>
    {/if}
</p>
