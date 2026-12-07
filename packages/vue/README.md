# @fragiola/command-bus-vue

Vue composables for [Fragiola Command Bus](https://fragiola.com/command-bus). It re-exports the
whole core, so it is the one package a Vue app installs.

```sh
pnpm add @fragiola/command-bus-vue
```

```ts
// command.ts
import {
    type AsyncAction,
    createCommand,
    createCommandComposables,
} from "@fragiola/command-bus-vue";

interface Actions {
    counter: { increment: AsyncAction };
}

export const command = createCommand<Actions>();
export const actions = command.actions;
export const { useHandle, useTransition, useInstances } =
    createCommandComposables(command);
```

```vue
<script setup lang="ts">
import { ref } from "vue";
import { actions, useHandle } from "./command";

const count = ref(0);

// registered before the mount, disposed on unmount
useHandle("counter.increment", () => {
    count.value++;
});
</script>

<template>
    <button @click="actions.counter.increment()">{{ count }}</button>
</template>
```

Documentation: **<https://fragiola.com/command-bus>**. ESM only.

MIT licence.
