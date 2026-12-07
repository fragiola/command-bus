<script lang="ts">
    import { onMount } from "svelte";
    import { bus } from "../bus";

    const { command } = bus();

    let { outcomes }: { outcomes: unknown[] } = $props();

    onMount(() => {
        command.actions.counter.add(1).then(
            (value) => outcomes.push(value),
            (error) => outcomes.push(error.reason),
        );
    });
</script>
