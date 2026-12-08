https://github.com/user-attachments/assets/46f7ecab-939f-4556-b199-d99e0eded83f

# Command Bus

A typed, framework-free command bus for web apps. Every action of the application is a named
command behind one `actions` object, with concurrency policies, lanes, cancellation, rate control
(debounce and throttle), a synchronous path for high-frequency updates, transition tracking ("is it
executing?") and instance discovery.

| package | for |
|---|---|
| [`@fragiola/command-bus`](packages/core) | the bus, no dependencies |
| [`@fragiola/command-bus-react`](packages/react) | React hooks |
| [`@fragiola/command-bus-vue`](packages/vue) | Vue composables |
| [`@fragiola/command-bus-angular`](packages/angular) | Angular injection functions |
| [`@fragiola/command-bus-svelte`](packages/svelte) | Svelte runes |

Documentation: <https://fragiola.com/command-bus>. Part of the [Fragiola](https://fragiola.com)
ecosystem.

## Development

```sh
pnpm install
pnpm check && pnpm typecheck && pnpm test && pnpm build
```

The rules of the repository are in [`AGENTS.md`](AGENTS.md).

MIT licence.
