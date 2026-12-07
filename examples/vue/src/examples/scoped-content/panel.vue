<script setup lang="ts">
import { ref } from "vue";
import { useHandle } from "./command";
import { styles } from "./styles";

// One panel is one instance of the `content` domain: same command, its own handler.
const props = defineProps<{ id: string; label: string }>();

const content = ref("Nothing yet");

useHandle(
    "content.show",
    (message) => {
        content.value = message;
    },
    {
        instanceId: props.id,
        // what `useInstances` gives to whoever lists the instances
        meta: { label: props.label },
    },
);
</script>

<template>
    <section data-testid="card" :aria-label="label" :class="styles.card">
        <h2 :class="styles.title">{{ label }}</h2>
        <p :class="styles.content">{{ content }}</p>
    </section>
</template>
