# Command Bus

A typed, framework-free **command bus** for web apps: every action of the application is a named
command behind one `actions` object, with concurrency policies, lanes, cancellation, rate control
(debounce and throttle), a synchronous path for high-frequency updates, transition tracking ("is it
executing?") and instance discovery.

It is a **function-API library**: a framework-free core and thin bindings per framework. It has no
model API, no `run`/`can`/`check`/`get`/`is` verbs, no primitives, no part or state attributes, no
JSON document and no schemas. It ships no UI of any kind.

| package | name | contains | depends on |
|---|---|---|---|
| `packages/core` | `@fragiola/command-bus` | the bus (`createCommand`), its policies, lanes, rate gates, the transitions and instances stores | nothing |
| `packages/react` | `@fragiola/command-bus-react` | `createCommandHooks` (`useHandle`, `useTransition`, `useInstances`) and the core re-exported | peer `react` (^19) |
| `packages/vue` | `@fragiola/command-bus-vue` | `createCommandComposables` (the same three, as composables) and the core re-exported | peer `vue` (^3.5) |
| `packages/angular` | `@fragiola/command-bus-angular` | `createCommandInjectors` (`injectHandle`, `injectTransition`, `injectInstances`) and the core re-exported | peer `@angular/core` |
| `packages/svelte` | `@fragiola/command-bus-svelte` | `createCommandRunes` (the same three, as runes) and the core re-exported | peer `svelte` (^5.29) |
| `examples/shared` | private | what every framework's examples share and no reader copies: metadata, themes, the embed protocol, the manifest builder, every Playwright spec | |
| `examples/react`, `vue`, `angular`, `svelte`, `site` | private | each framework's examples (one embed app per framework, same ids) and the pages, exported for fragiola.com | `examples/shared` |

The ecosystem guidelines (`~/organizations/fragiola/guidelines`) cover what this file does not
decide.

## Non-negotiable rules

A change that breaks one is a decision for the maintainer, not an implementation detail.

1. **Names.** Packages `@fragiola/command-bus` and `@fragiola/command-bus-<framework>`; repo
   `fragiola/command-bus`; fragiola.com slug `/command-bus`; dev port `5200`.
2. **The public API is the bus as it was brought** (see Provenance): `createCommand<Actions>()`
   returning `actions`, `handle`, `dispatch`, `has`, `cancel`, `on`, `transitions`, `instances`; the
   action types `AsyncAction`, `ScopedAsyncAction`, `SyncAction`, `ScopedSyncAction`;
   `CommandAborted`, `isAborted`, `transitionKey`. It is not redesigned, renamed or wrapped in a
   model.
3. **The core depends on nothing** (`packages/core/tests/guard.test.ts`): no import but its own
   files, no dependency of any kind, nothing only Node has, no `any`, and no global DOM. The one
   exception the guard pins: the `typeof`-guarded `requestAnimationFrame` / `cancelAnimationFrame`
   of `throttle: "frame"` in `src/bus/bus.ts`, with its timer fallback. A bus has no root element,
   so there is no owner document to go through.
4. **The core never logs and never reads the environment.** Observability is `command.on`.
5. **An adapter is bindings, never logic.** One factory per package takes the bus and returns the
   same three capabilities: register a handler for the life of a component, read whether a
   transition key is executing, read the instances of a domain. The same semantics everywhere:
   - the handler called is always the latest closure;
   - it registers once, and again only when the command or the `instanceId` changes;
   - the other options (`concurrency`, `debounce`, `meta`, ...) are read when it registers;
   - subscriptions are per key (`transitions.on(serializedKey)`, `instances.subscribe(domain)`),
     never to the whole bus;
   - safe on the server.
   Each adapter re-exports the whole core (`export *`): it is the one package an app installs. A
   rule an adapter needs is a change to the core.
6. **Hot paths stay as they are.** A sync dispatch is a map lookup plus the handler call when
   nothing listens. Events cost nothing without a listener. One proxy per action path, cached.
   Lanes and rate gates exist only while busy. Transition and instance listeners run only when
   their own key changes.
7. **Light and fast, as a habit, not a limit.** No duplicated logic, no heavy abstraction where
   simple code works, ESM only, `"sideEffects": false`. **There are no numeric size or timing
   budgets**: none is created, and no change is stopped, refused or questioned for its size.
   `pnpm bench` is a report.
8. **App policy stays in the app.** No logger, devtools, persistence or retry policy in a package;
   the docs and examples show them as copyable code.
9. **Source layout** (`pnpm check:layout`): kebab-case names; a `src/` root holds only its entry.
   Core: `src/bus/` (the bus, its errors and types) and `src/stores/` (transitions, instances,
   keyed listeners); `tests/` mirrors `src/`. Adapters: `hooks/` (React), `composables/` (Vue),
   `src/lib/inject/` (Angular), `runes/` (Svelte). No barrel files inside the folders.
10. **Every rule a reviewer would have to remember is a test.**

## Provenance

- **The bus comes from the maintainer's own lab**, `maurodesouza/commands-lab` (Command Bus V3,
  commit `21461ad`): the core, the React bindings, their tests, the bench, the docs text and the
  demo components the examples started from. It is the same author's code, moved here, not an
  upstream reference. V1 and V2 of the lab, its app shell and its size budget were left behind.
- **For any other source, references are references only.** An upstream project
  (`~/organizations/fragiola/references/`, or anything else) is studied to understand features,
  behaviour and edge cases. Nothing is copied from it: no code, files, types, tests, CSS or docs
  text, no API taken as is, not even adapted or translated snippets. No upstream reference was
  used to build this library.
- Code reused from another Fragiola project keeps a header naming its origin
  (`// From Pivot Table (fragiola/pivot-table, <path>), same author and licence.`).

## Conventions

- pnpm (pinned), Node >= 24, TypeScript 7 (strict, `noUncheckedIndexedAccess`,
  `verbatimModuleSyntax`), tsdown, Vitest, Playwright (Chromium), Biome (4 spaces, double quotes).
  Dependencies pinned to exact versions.
- In dev, packages resolve to sources through the `@fragiola/source` export condition; published
  `exports` are `publishConfig.exports`, dist only.
- Commits: gitmoji-conventional (`✨ feat(core): ...`, `🐛 fix(react): ...`, `✅ test`,
  `🔧 chore`, `📝 docs`). Branches `<type>/epic-<n>-...`, worktrees under `.worktrees/`.
- Code, docs and commit messages in English.
- Every PR that changes what a package ships carries a changeset. The packages are one `fixed`
  group.

## Scripts

| script | does |
|---|---|
| `pnpm check` / `check:fix` | Biome lint and format, and `check:layout` |
| `pnpm typecheck` | every package and app |
| `pnpm test` | Vitest across the packages, the examples and the site |
| `pnpm build` | every package, then `check-dts` (no `any` in built declarations) |
| `pnpm bench` | the dispatch bench, a report |
| `pnpm e2e` | Playwright against each examples app |
| `pnpm check:package` | pack, `exports`, `publint`, `attw`, a smoke app per adapter |
| `pnpm site:export` / `site:dev` | the fragiola.com export and its dev server |

## CI

`.github/workflows/ci.yml` runs on pull requests and on a manual run. A push to `main` runs no
test, only the `Trigger www build` job, which asks fragiola/www to rebuild `/command-bus`
(`WWW_DISPATCH_TOKEN`; skipped without the secret).

- Jobs: Checks (`check`, `build`, `typecheck`, `test`), Package (`check:package`), Changesets,
  Changes (picks the E2E suites a change can affect, `scripts/e2e-suites.ts`), E2E (a matrix over
  the `examples/*` apps), Site export.
- Every Playwright job runs in `mcr.microsoft.com/playwright:v<version>-noble`, the exact version
  the examples pin; no `playwright install`. `site/tests/ci-workflow.test.ts` ties the two.
- No size or bench gate.
- Releasing is its own workflow, `.github/workflows/release.yml`: Changesets versions the five
  packages together and npm trusted publishing (OIDC, provenance, no token) publishes them when
  the Version Packages PR is merged. `docs/releasing.md` is the runbook; never publish by hand
  beyond its first-release stubs.
