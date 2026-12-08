# @fragiola/command-bus-angular

## 0.1.0

### Minor Changes

- [#9](https://github.com/fragiola/command-bus/pull/9) [`3724cf6`](https://github.com/fragiola/command-bus/commit/3724cf694138c72d53d1b35045109b76a02b48ce) Thanks [@maurodesouza](https://github.com/maurodesouza)! - First version. A typed command bus: `createCommand<Actions>()` with async, scoped and sync actions,
  six concurrency policies, lanes, cancellation, debounce and throttle, timeouts, transitions,
  instance discovery and events. Bindings for React (`createCommandHooks`), Vue
  (`createCommandComposables`), Angular (`createCommandInjectors`) and Svelte (`createCommandRunes`),
  each registering a handler for the life of a component and reading transitions and instances as
  the framework's reactive state.

### Patch Changes

- Updated dependencies [[`3724cf6`](https://github.com/fragiola/command-bus/commit/3724cf694138c72d53d1b35045109b76a02b48ce)]:
  - @fragiola/command-bus@0.1.0
