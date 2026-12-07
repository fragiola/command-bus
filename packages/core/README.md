# @fragiola/command-bus

The framework-free core of [Fragiola Command Bus](https://fragiola.com/command-bus): a typed
command bus for web apps. Every action of the application is a named command behind one `actions`
object, with concurrency policies, lanes, cancellation, debounce and throttle, a synchronous path
for high-frequency updates, transition tracking and instance discovery. No dependencies, no
framework code: the React, Vue, Angular and Svelte packages bind it to each framework.

```sh
pnpm add @fragiola/command-bus
```

```ts
import { type AsyncAction, createCommand } from "@fragiola/command-bus";

interface Actions {
    search: { run: AsyncAction<string, string[]> };
}

const command = createCommand<Actions>();

command.handle(
    "search.run",
    async (term, { signal }) => {
        const response = await fetch(`/api/search?q=${term}`, { signal });
        return response.json();
    },
    { concurrency: "latest", debounce: 300 },
);

const results = await command.actions.search.run("command bus");
```

Documentation: **<https://fragiola.com/command-bus>**. ESM only.

MIT licence.
