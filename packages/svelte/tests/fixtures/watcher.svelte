<script lang="ts">
    import { bus } from "../bus";

    const { useTransition } = bus();

    let { name }: { name: string } = $props();

    const executing = useTransition(() => [name]);
</script>

<span data-testid={name}>{String(executing.current)}</span>
