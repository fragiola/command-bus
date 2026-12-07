# @fragiola/command-bus-angular

Angular injection functions for [Fragiola Command Bus](https://fragiola.com/command-bus), on
signals and ready for zoneless apps. It re-exports the whole core, so it is the one package an
Angular app installs.

```sh
pnpm add @fragiola/command-bus-angular
```

```ts
// command.ts
import {
    type AsyncAction,
    createCommand,
    createCommandInjectors,
} from "@fragiola/command-bus-angular";

interface Actions {
    counter: { increment: AsyncAction };
}

export const command = createCommand<Actions>();
export const actions = command.actions;
export const { injectHandle, injectTransition, injectInstances } =
    createCommandInjectors(command);
```

```ts
import { Component, signal } from "@angular/core";
import { actions, injectHandle } from "./command";

@Component({
    selector: "app-counter",
    template: `<button (click)="actions.counter.increment()">{{ count() }}</button>`,
})
export class Counter {
    readonly actions = actions;
    readonly count = signal(0);

    constructor() {
        // registered for the life of the component
        injectHandle("counter.increment", () => this.count.update((n) => n + 1));
    }
}
```

Documentation: **<https://fragiola.com/command-bus>**. ESM only.

MIT licence.
