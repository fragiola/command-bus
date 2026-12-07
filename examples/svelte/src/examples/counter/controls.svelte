<!-- The buttons only dispatch: they know the commands, not who handles them. -->
<script lang="ts">
    import { actions, useTransition } from "./command";
    import { styles } from "./styles";

    // true from the moment a reset is accepted until it settles
    const resetting = useTransition(["counter.reset"]);
</script>

<div class={styles.row}>
    <button
        type="button"
        class={styles.button}
        onclick={() => actions.counter.decrement()}
    >
        Decrement
    </button>
    <button
        type="button"
        class={styles.button}
        onclick={() => actions.counter.increment()}
    >
        Increment
    </button>
    <button
        type="button"
        class={styles.quiet}
        disabled={resetting.current}
        aria-busy={resetting.current}
        onclick={() => actions.counter.reset()}
    >
        Reset
    </button>
</div>
