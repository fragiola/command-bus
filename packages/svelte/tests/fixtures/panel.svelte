<script lang="ts">
    import { bus } from "../bus";

    const { useHandle } = bus();

    let { id }: { id: string } = $props();

    useHandle(
        "panel.open",
        () => {},
        () => ({ instanceId: id }),
    );
</script>
