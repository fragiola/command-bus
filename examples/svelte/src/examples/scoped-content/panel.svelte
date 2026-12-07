<!-- One panel is one instance of the `content` domain: same command, its own handler. -->
<script lang="ts">
    import { useHandle } from "./command";
    import { styles } from "./styles";

    let { id, label }: { id: string; label: string } = $props();

    let content = $state("Nothing yet");

    useHandle(
        "content.show",
        (message) => {
            content = message;
        },
        // what `useInstances` gives to whoever lists the instances
        () => ({ instanceId: id, meta: { label } }),
    );
</script>

<section data-testid="card" aria-label={label} class={styles.card}>
    <h2 class={styles.title}>{label}</h2>
    <p class={styles.content}>{content}</p>
</section>
