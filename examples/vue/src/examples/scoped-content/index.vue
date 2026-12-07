<script setup lang="ts">
import { ref } from "vue";
import { actions, useInstances } from "./command";
import Panel from "./panel.vue";
import { styles } from "./styles";

const message = ref("");
const rightMounted = ref(true);

// The panels mounted right now: the toolbar never keeps its own list.
const panels = useInstances("content");
</script>

<template>
    <div :class="styles.root">
        <div data-testid="card" :class="styles.card">
            <label :class="styles.field">
                <span :class="styles.label">Message</span>
                <input v-model="message" type="text" :class="styles.input" />
            </label>
            <label :class="styles.check">
                <input v-model="rightMounted" type="checkbox" />
                Right panel
            </label>
            <div :class="styles.row">
                <button
                    v-for="panel in panels"
                    :key="panel.id"
                    type="button"
                    :class="styles.button"
                    @click="
                        actions.content.show(message, { instanceId: panel.id })
                    "
                >
                    Show in {{ panel.label }}
                </button>
            </div>
        </div>
        <Panel id="left" label="Left panel" />
        <Panel v-if="rightMounted" id="right" label="Right panel" />
    </div>
</template>
