<script lang="ts">
    import { bus } from "../bus";

    const { useHandle, useTransition, useInstances } = bus();

    useHandle("job.run", () => {});
    const executing = useTransition(["job"]);
    const panels = useInstances("panel");
</script>

<output>{executing.current} {panels.current.map((item) => item.id).join(",")}</output>
