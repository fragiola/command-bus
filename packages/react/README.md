# @fragiola/command-bus-react

React hooks for [Fragiola Command Bus](https://fragiola.com/command-bus). It re-exports the whole
core, so it is the one package a React app installs.

```sh
pnpm add @fragiola/command-bus-react
```

```tsx
import {
    type AsyncAction,
    createCommand,
    createCommandHooks,
} from "@fragiola/command-bus-react";

interface Actions {
    counter: { increment: AsyncAction };
}

export const command = createCommand<Actions>();
export const actions = command.actions;
export const { useHandle, useTransition, useInstances } =
    createCommandHooks(command);

function Counter() {
    const [count, setCount] = useState(0);

    // registered once, always the latest closure, disposed on unmount
    useHandle("counter.increment", () => setCount(count + 1));

    return <button onClick={() => actions.counter.increment()}>{count}</button>;
}
```

Documentation: **<https://fragiola.com/command-bus>**. ESM only.

MIT licence.
