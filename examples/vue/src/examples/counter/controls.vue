<script setup lang="ts">
import { actions, useTransition } from "./command";
import { styles } from "./styles";

// The buttons only dispatch: they know the commands, not who handles them.

// true from the moment a reset is accepted until it settles
const resetting = useTransition(["counter.reset"]);
</script>

<template>
    <div :class="styles.row">
        <button
            type="button"
            :class="styles.button"
            @click="actions.counter.decrement()"
        >
            Decrement
        </button>
        <button
            type="button"
            :class="styles.button"
            @click="actions.counter.increment()"
        >
            Increment
        </button>
        <button
            type="button"
            :class="styles.quiet"
            :disabled="resetting"
            :aria-busy="resetting"
            @click="actions.counter.reset()"
        >
            Reset
        </button>
    </div>
</template>
