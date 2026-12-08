# Examples (Angular)

The same examples as `examples/react/src/examples`, with the same ids, metadata, behaviour, roles,
accessible names and test ids, written in Angular 22 (standalone components, signals, zoneless,
OnPush) with `@fragiola/command-bus-angular`. Each folder is one example of the site's gallery
(`fragiola.com/command-bus/examples/<folder>`), rendered alone by this app at
`index.html?id=<folder>`.

```
src/examples/
  <id>/index.ts      the example: the component it default-exports, its template inline
  <id>/command.ts    its bus: the `Actions` interface, `createCommand` and the injection functions
                     (`createCommandInjectors`), created once
  <id>/styles.ts     how it looks: one class string per part, as examples/react's
  <id>/*.ts          a component React writes in the same .tsx file (the counter's controls, a
                     panel, a policy's card), or data two of the example's files read
  _kit/              shared demo content: sleep.ts (a stand-in for a request, abortable) and the
                     examples' fake data; no bus, no styles
```

What every framework's examples share, and no reader copies, lives once in `examples/shared`
(`examples-shared`, private): each example's metadata (`src/meta/<id>.ts`), the levels, the five
themes, the embed's messages, the manifest builder, the loader generator and every Playwright spec
(`e2e/`), run against each framework's embed.

An example keeps its id, its roles, its accessible names and its test ids (`card` on each card)
in every framework: the shared specs reach it through those only.

## What differs from React, by Angular's idioms

- State is signals (`signal`, `computed`), read in the template; a handler reads the signal when it
  runs (`this.count.set(this.count() + 1)`), so it registers once.
- `injectHandle`, `injectTransition` and `injectInstances` are called in an injection context: a
  field initialiser or the constructor. With plain arguments the handler registers at once; when
  the options come from an input (`instanceId`), they are given as a getter
  (`() => ({ instanceId: this.policy() })`) and the handler registers once the input is set.
- A handle React writes as a hook (`use-board.ts`) is a function called in an injection context
  (`inject-board.ts`, `injectBoard()`): it creates the signals, registers the handlers and returns
  the signals read-only. A listener on the window is a host listener (`"(window:keydown)"`).
- An input is as fresh as the last change detection. A component that reads state inside an event
  that may follow another in the same frame (the macro recorder's canvas: a press, then its click)
  receives the handle itself and reads its signals when the event runs.
- Inputs and checkboxes are plain bindings over signals (`[value]="term()"`,
  `(input)="search(box.value)"`): no forms module.
- A component's own element is out of the layout (`host: { class: "contents" }`): the parts are its
  template's. Classes are bound from `styles.ts` (`[class]="styles.card"`); a part's state is
  styled through its `data-*` and `aria-*` attributes, never a class binding.

## Levels

| level | title | what belongs in it |
|---|---|---|
| `basics` | Basics | the first commands: dispatching, handling, transitions, scoped actions and instances |
| `apps` | Whole apps | a small app whose every action goes through one `actions` object: many ways in, one log, record and replay |
| `concurrency` | Concurrency | what happens when calls overlap: policies, cancellation, debounce |
| `performance` | High-frequency updates | updates that must be instant: sync actions beside a deferred async one |

## Adding an example

1. Write it in `examples/react` first, with its metadata in `examples/shared/src/meta/<id>.ts` and
   its spec in `examples/shared/e2e/examples/<id>.spec.ts`: one spec for every framework.
2. Create `src/examples/<id>/` here with `index.ts`, `command.ts` and `styles.ts`, with the same id,
   roles and accessible names.

## Rules (each one a test)

- Imports: `@angular/core`, `@fragiola/command-bus-angular` and relative files, nothing else.
- Every example of `examples/react` is here, with the same id; `index.ts` default-exports its
  component.
- Every component is `OnPush`, its template inline.
- Classes live in `styles.ts`: no class string, `[class.x]`, `[ngClass]` or `cn()` in a template,
  and no host class but `contents`. No fixed colour: palette roles and the themes' `--cb-*` tokens
  only.
- `createCommand` and `createCommandInjectors` are called in `command.ts` only.
- A folder without metadata fails.
