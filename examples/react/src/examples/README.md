# Examples

Each folder is one example of the site's gallery (`fragiola.com/command-bus/examples/<folder>`),
rendered alone by this app at `index.html?id=<folder>`.

```
src/examples/
  <id>/index.tsx     the example (default export)
  <id>/command.ts    its bus: the `Actions` interface, `createCommand` and the hooks, created once
  <id>/styles.ts     how it looks: one class string per part
  <id>/*.ts(x)       whatever reads better apart: its data, its handle (`use-<name>.ts`: the state
                     and the handlers), a panel of its interface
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

1. Create `src/examples/<id>/` with `index.tsx`, `command.ts` and `styles.ts`, and its metadata in
   `examples/shared/src/meta/<id>.ts`.
2. Write it in the other frameworks' apps with the same id, roles and accessible names.
3. Add `examples/shared/e2e/examples/<id>.spec.ts`: one spec for every framework.

## Rules (each one a test)

- Imports: `react`, `@fragiola/command-bus-react` and relative files, nothing else.
- Classes live in `styles.ts`: no class string in a `.tsx`. No fixed colour: palette roles and the
  themes' `--cb-*` tokens only.
- `createCommand` and `createCommandHooks` are called in `command.ts` only.
- A folder without metadata fails.
