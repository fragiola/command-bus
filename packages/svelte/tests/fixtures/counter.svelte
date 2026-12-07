<script lang="ts">
    import { bus } from "../bus";

    const { useHandle } = bus();

        let total = $state(0);

    useHandle("counter.add", (amount) => {
        total += amount;
        return total;
    });
</script>

<output>{total}</output>
