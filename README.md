# Command Bus

`@fragiola/command-bus` is a typed, framework-free command bus for web apps: every action of the
application is a named command behind one `actions` object, with concurrency policies, lanes,
cancellation, rate control (debounce and throttle), a synchronous path for high-frequency updates,
transition tracking ("is it executing?") and instance discovery.

The core has zero dependencies. Thin bindings connect it to each framework:
`@fragiola/command-bus-react`, `-vue`, `-angular` and `-svelte`.

Part of the [Fragiola](https://fragiola.com) ecosystem.
