<script lang="ts">
    import { bus } from "../bus";

    const { useInstances } = bus();

    
    const panels = useInstances("panel");
</script>

<output>{panels.current.map((item) => item.id).join(",")}</output>
