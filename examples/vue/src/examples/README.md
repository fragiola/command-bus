# Examples

Each folder is one example of the site's gallery (`fragiola.com/command-bus/examples/<folder>`),
rendered alone by this app at `index.html?id=<folder>`. The same examples as `examples/react`, with
the same ids, written for Vue.

```
src/examples/
  <id>/index.vue     the example (a single-file component, `<script setup lang="ts">`)
  <id>/<part>.vue    a component of its own, when the example has one (a panel, a card)
  <id>/command.ts    its bus: the `Actions` interface, `createCommand` and the composables, created once
  <id>/styles.ts     how it looks: one class string per part
  _kit/              shared demo content: sleep.ts (a stand-in for a request, abortable) and the
                     examples' fake data; no bus, no styles
```

What every framework's examples share, and no reader copies, lives once in `examples/shared`
(`examples-shared`, private): each example's metadata (`src/meta/<id>.ts`), the levels, the five
themes, the embed's messages, the manifest builder, the loader generator and every Playwright spec
(`e2e/`), run against each framework's embed.

An example keeps its id, its roles, its accessible names and its test ids (`card` on each card)
in every framework: the shared specs reach it through those only.

## Levels

| level | title | what belongs in it |
|---|---|---|
| `basics` | Basics | the first commands: dispatching, handling, transitions, scoped actions and instances |
| `apps` | Whole apps | a small app whose every action goes through one `actions` object: many ways in, one log, record and replay |
| `concurrency` | Concurrency | what happens when calls overlap: policies, cancellation, debounce |
| `performance` | High-frequency updates | updates that must be instant: sync actions beside a deferred async one |

## Adding an example

1. Write it in `examples/react` first, with its metadata in `examples/shared/src/meta/<id>.ts`.
2. Create `src/examples/<id>/` here with `index.vue`, `command.ts` and `styles.ts` (the same class
   strings as React's), keeping the id, the roles and the accessible names.
3. `examples/shared/e2e/examples/<id>.spec.ts` is one spec for every framework: it must pass here
   unchanged.

## Rules (each one a test)

- Imports: `vue`, `@fragiola/command-bus-vue` and relative files, nothing else.
- Classes live in `styles.ts` and are bound (`:class="styles.part"`): no class string in a `.vue`.
  No fixed colour: palette roles and the themes' `--cb-*` tokens only.
- `createCommand` and `createCommandComposables` are called in `command.ts` only.
- The examples are those of `examples/react`, with the same ids.
- A folder without metadata fails.
