---
"@fragiola/command-bus": minor
"@fragiola/command-bus-react": minor
"@fragiola/command-bus-vue": minor
"@fragiola/command-bus-angular": minor
"@fragiola/command-bus-svelte": minor
---

First version. A typed command bus: `createCommand<Actions>()` with async, scoped and sync actions,
six concurrency policies, lanes, cancellation, debounce and throttle, timeouts, transitions,
instance discovery and events. Bindings for React (`createCommandHooks`), Vue
(`createCommandComposables`), Angular (`createCommandInjectors`) and Svelte (`createCommandRunes`),
each registering a handler for the life of a component and reading transitions and instances as
the framework's reactive state.
