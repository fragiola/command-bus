<script lang="ts">
    import { bus } from "../bus";

    const { useHandle } = bus();

    
    useHandle("counter.add", (amount) => amount);
</script>
