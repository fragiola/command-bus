<div align="center" id="top">
  <img src=".github/assets/cover.png" width="900" alt="Command Bus" />

  <a href="https://fragiola.com/command-bus/examples">Demo</a> &#xa0; | &#xa0; <a href="https://fragiola.com/command-bus/docs/getting-started/introduction">Docs</a> &#xa0; | &#xa0; <a href="https://www.npmjs.com/package/@fragiola/command-bus">npm</a>
</div>

<div align="center">
  <h1>Command Bus</h1>
  <h3>A typed command bus for app logic: declare your actions, handle them anywhere, and decide what overlapping calls do.</h3>
</div>

<p align="center">
  <a href="https://github.com/fragiola/command-bus/fork" target="_blank">
    <img src="https://img.shields.io/github/forks/fragiola/command-bus?" alt="Badge showing the total of project forks"/>
  </a>

  <a href="https://github.com/fragiola/command-bus/stargazers" target="_blank">
    <img src="https://img.shields.io/github/stars/fragiola/command-bus?" alt="Badge showing the total of project stars"/>
  </a>

  <a href="https://github.com/fragiola/command-bus/commits/main" target="_blank">
    <img src="https://img.shields.io/github/commit-activity/m/fragiola/command-bus?" alt="Badge showing average commit frequency per month"/>
  </a>

  <a href="https://github.com/fragiola/command-bus/commits/main" target="_blank">
    <img src="https://img.shields.io/github/last-commit/fragiola/command-bus?" alt="Badge showing when the last commit was made"/>
  </a>

  <a href="https://github.com/fragiola/command-bus/issues" target="_blank">
    <img src="https://img.shields.io/github/issues/fragiola/command-bus?" alt="Badge showing the total of project issues"/>
  </a>

  <a href="https://github.com/fragiola/command-bus/pulls" target="_blank">
    <img src="https://img.shields.io/github/issues-pr/fragiola/command-bus?" alt="Badge showing the total of project pull-requests"/>
  </a>

  <a href="https://www.npmjs.com/package/@fragiola/command-bus" target="_blank">
    <img src="https://img.shields.io/npm/v/@fragiola/command-bus?color=cb3837" alt="Badge showing the published package version"/>
  </a>

  <a href="https://www.npmjs.com/package/@fragiola/command-bus" target="_blank">
    <img src="https://img.shields.io/npm/dm/@fragiola/command-bus?color=cb3837" alt="Badge showing the package downloads per month"/>
  </a>

  <a href="https://github.com/fragiola/command-bus/blob/main/LICENSE" target="_blank">
    <img src="https://img.shields.io/github/license/fragiola/command-bus?color=f85149" alt="Badge showing project license type"/>
  </a>
</p>

<p align="center">
  <a href="#dart-about">About</a> &#xa0; | &#xa0;
  <a href="#sparkles-features">Features</a> &#xa0; | &#xa0;
  <a href="#package-packages">Packages</a> &#xa0; | &#xa0;
  <a href="#inbox_tray-installation">Installation</a> &#xa0; | &#xa0;
  <a href="#wrench-usage">Usage</a> &#xa0; | &#xa0;
  <a href="https://fragiola.com/command-bus/docs/getting-started/introduction">Docs</a> &#xa0; | &#xa0;
  <a href="#hammer_and_wrench-development">Development</a> &#xa0; | &#xa0;
  <a href="#memo-license">License</a>
</p>

## :dart: About ##

A button, a keyboard shortcut, a command palette and a teammate's remote event often trigger the same logic, and each feature ends up writing again what happens when a call arrives before the previous one finished, how to cancel it, how to debounce it and how to show that it is running. **That plumbing gets rewritten in every feature, a little differently each time.** 😩

**Command Bus is a typed, framework-free command bus for web apps: every action of the application is a named command behind one `actions` object.** A button calls `actions.cart.add(product)`; a handler registered somewhere else runs the logic. The two never import each other: they share one typed interface of actions. 🚌

**Concurrency policies, lanes, cancellation, debounce and throttle, a synchronous path for high-frequency updates, transitions ("is it executing?") and instance discovery come with it.** Your state, your requests and your components stay yours: the bus stores no application data and renders nothing. Thin bindings connect it to React, Vue, Angular and Svelte. 🔌

&#xa0;

https://github.com/user-attachments/assets/46f7ecab-939f-4556-b199-d99e0eded83f

## :sparkles: Features ##

- :label: **Typed actions**: one interface declares every action, its payload and its result, and the compiler checks both the call and the handler.

- :traffic_light: **Six concurrency policies**: `parallel`, `latest`, `drop`, `queue`, `queue-latest` and `share`, with lanes choosing which calls a policy arbitrates.

- :stop_sign: **Cancellation**: every handler gets an `AbortSignal`, and a superseded, cancelled or timed-out call rejects with a reason.

- :hourglass_flowing_sand: **Debounce and throttle**: per command, per lane or per dispatch, in milliseconds or animation frames, composed with the policy.

- :zap: **Sync actions**: updates that cannot wait (a slider, a color picker) run in the caller's stack, with no promise.

- :hourglass: **Transitions**: whether a command (or any key you choose) is executing, as a fine-grained subscription.

- :mag: **Instance discovery**: one handler per instance with `instanceId`, and which instances of a domain are mounted now.

- :loudspeaker: **Events**: one listener observes every command for logging, devtools and analytics, at no cost while nothing listens.

- :electric_plug: **Bindings for four frameworks**: React hooks, Vue composables, Angular injection functions and Svelte runes, tied to the component lifecycle.

- :feather: **Light core**: plain TypeScript with no runtime dependency, in a browser, on a server or in a worker.

## :package: Packages ##

| Package | Description | Version |
| --- | --- | --- |
| [`@fragiola/command-bus`](packages/core) | The bus: framework-free, no dependencies. | <img src="https://img.shields.io/npm/v/@fragiola/command-bus?color=cb3837" alt="@fragiola/command-bus version"/> |
| [`@fragiola/command-bus-react`](packages/react) | React hooks (`createCommandHooks`), with the core re-exported. | <img src="https://img.shields.io/npm/v/@fragiola/command-bus-react?color=cb3837" alt="@fragiola/command-bus-react version"/> |
| [`@fragiola/command-bus-vue`](packages/vue) | Vue composables (`createCommandComposables`), with the core re-exported. | <img src="https://img.shields.io/npm/v/@fragiola/command-bus-vue?color=cb3837" alt="@fragiola/command-bus-vue version"/> |
| [`@fragiola/command-bus-angular`](packages/angular) | Angular injection functions on signals (`createCommandInjectors`), with the core re-exported. | <img src="https://img.shields.io/npm/v/@fragiola/command-bus-angular?color=cb3837" alt="@fragiola/command-bus-angular version"/> |
| [`@fragiola/command-bus-svelte`](packages/svelte) | Svelte runes (`createCommandRunes`), with the core re-exported. | <img src="https://img.shields.io/npm/v/@fragiola/command-bus-svelte?color=cb3837" alt="@fragiola/command-bus-svelte version"/> |

## :inbox_tray: Installation ##

An app installs one package, the one for its framework: it re-exports the whole core, so `createCommand`, the action types and `isAborted` come from the same import as the bindings.

```bash
# React
$ pnpm add @fragiola/command-bus-react

# Vue
$ pnpm add @fragiola/command-bus-vue

# Angular
$ pnpm add @fragiola/command-bus-angular

# Svelte
$ pnpm add @fragiola/command-bus-svelte
```

Code that runs outside a framework (a worker, a server, a script, a test) can use the core alone: `pnpm add @fragiola/command-bus`.

* Peer dependencies: `react` ^19, `vue` ^3.5, `@angular/core` ^22 (zoneless works: the bindings are signals), or `svelte` ^5.29;
* Every package is ESM only, with no runtime dependency besides the core, and free of side effects.

## :wrench: Usage ##

Declare the actions and create the bus and its bindings once, in a module:

```ts
// command.ts
import { type AsyncAction, createCommand, createCommandHooks } from "@fragiola/command-bus-react";

interface Actions {
  counter: {
    increment: AsyncAction;
    decrement: AsyncAction;
    reset: AsyncAction;
  };
}

export const command = createCommand<Actions>();
export const actions = command.actions;
export const { useHandle, useTransition, useInstances } = createCommandHooks(command);
```

The component that owns the state registers the handlers; any other code dispatches through `actions`, without knowing who answers:

```tsx
// counter.tsx
import { useState } from "react";
import { actions, useHandle, useTransition } from "./command";

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export function Counter() {
  const [count, setCount] = useState(0);
  const resetting = useTransition(["counter.reset"]);

  useHandle("counter.increment", () => setCount(count + 1));
  useHandle("counter.decrement", () => setCount(count - 1));
  useHandle(
    "counter.reset",
    async () => {
      await sleep(600); // a request
      setCount(0);
    },
    // A second reset while one is running is dropped.
    { concurrency: "drop" },
  );

  return (
    <div>
      <output aria-label="Count">{count}</output>
      <button type="button" onClick={() => actions.counter.decrement()}>-</button>
      <button type="button" onClick={() => actions.counter.increment()}>+</button>
      <button type="button" disabled={resetting} onClick={() => actions.counter.reset()}>
        Reset
      </button>
    </div>
  );
}
```

`useHandle` registers once, always calls the latest function (no `useCallback`) and disposes on unmount. The same counter in Vue, Angular and Svelte, the policies and the full API are in the [documentation](https://fragiola.com/command-bus/docs/getting-started/introduction). Every example runs live on [fragiola.com](https://fragiola.com/command-bus/examples).

## :hammer_and_wrench: Development ##

Requires [Node](https://nodejs.org) 24 or newer and [pnpm](https://pnpm.io) 12.

```bash
# Clone this project
$ git clone https://github.com/fragiola/command-bus

# Access
$ cd command-bus

# Install dependencies
$ pnpm install

# The React examples, live
$ pnpm dev

# Lint + format, and the source layout
$ pnpm check
$ pnpm typecheck

# Unit tests
$ pnpm test

# The benchmarks
$ pnpm bench

# Build every package
$ pnpm build

# The packed packages: publint and attw
$ pnpm check:package

# End-to-end tests of every framework's examples (Playwright)
$ pnpm e2e
```

Releasing: see [`docs/releasing.md`](docs/releasing.md). Contributors and agents: read [AGENTS.md](AGENTS.md) first.

## :memo: License ##

This project is licensed under the MIT License. For more details, please refer to the [LICENSE](LICENSE) file.


Made with :heart: by <a href="https://github.com/fragiola" target="_blank">Fragiola</a>

&#xa0;

<a href="#top">Back to top</a>
