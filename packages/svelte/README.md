# @fragiola/command-bus-svelte

Svelte 5 runes for [Fragiola Command Bus](https://fragiola.com/command-bus). It re-exports the
whole core, so it is the one package a Svelte app installs.

```sh
pnpm add @fragiola/command-bus-svelte
```

```ts
// command.ts
import {
    type AsyncAction,
    createCommand,
    createCommandRunes,
} from "@fragiola/command-bus-svelte";

interface Actions {
    counter: { increment: AsyncAction };
}

export const command = createCommand<Actions>();
export const actions = command.actions;
export const { useHandle, useTransition, useInstances } =
    createCommandRunes(command);
```

```svelte
<script lang="ts">
    import { actions, useHandle } from "./command";

    let count = $state(0);

    // registered as the component is created, disposed when it is destroyed
    useHandle("counter.increment", () => {
        count++;
    });
</script>

<button onclick={() => actions.counter.increment()}>{count}</button>
```

Documentation: **<https://fragiola.com/command-bus>**. ESM only. Svelte 5, runes mode.

MIT licence.
