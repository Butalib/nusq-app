---
name: state
description: Decide where state lives, who owns it, and how it flows in Angular/Ionic code that uses signals and services. Use whenever a task adds, moves, or changes state - component state, shared service state, server data with loading, error, and skeleton visibility, filters or query state, form state, derived values, caching - or when two places hold the same data. Use it before writing any service, store, signal, resource, or RxJS state code.
---

# State

Every piece of state has one owner. Decide the owner before writing code.

## Gate (answer before any code)

Answer all five. Any answer that is MISSING triggers the Grounding Contract in `AGENTS.md`: ask, do not guess.

1. What does this state represent?
2. Which category is it (table below)?
3. Who owns it? Give a file path that is FOUND, or a new path the user agreed to.
4. Who may write it, and who only reads it?
5. How long does it live (component, route, session, app)?

## Category -> owner -> mechanism

| Category | Owner | Mechanism |
|---|---|---|
| UI-only (open/closed, active tab) | the component | `signal()` |
| Derived from other state | same owner as its sources | `computed()`; never store it |
| Dependent value that resets when its source changes | the component or service holding the source | `linkedSignal()` |
| Server data | one feature service | `resource()` / `httpResource()`, or a service with signals |
| Loading and error status of a data source | the same owner as the data | one status union + a computed view state (see Loading state) |
| Whether one media element (image, avatar) has loaded | the component | `signal(false)`, set on the element's load event |
| Feature state shared by several components | one feature service | service with private writable signals, public `asReadonly()` |
| App-wide constants and config | DI | `InjectionToken` + `provideX(config)` |
| Form values and validity | the form | the form API; do not mirror it into signals |
| Which page, filter, or id is selected in the URL | the router | read from route/query params |
| Event streams (websocket, DOM events) | the boundary service | RxJS inside, `toSignal()` at the consumer |

The resource APIs and `linkedSignal` depend on the Angular version. Read the version from `package.json` first. If it is not FOUND, ask. If the installed version lacks the API, use a service with signals and `HttpClient`.

## Rules

1. One owner per state. A second copy is a bug, not a cache.
2. Write only through the owner's methods. Consumers never mutate a signal or array they received.
3. Expose read-only: private writable signal, public `asReadonly()`.
4. Never store derived values. Use `computed()`.
5. Update immutably: `update(list => [...list, item])`. Never mutate in place.
6. Use `effect()` for side effects only (logging, storage, DOM calls). Do not use it to copy one signal into another. Use `computed()` or `linkedSignal()`.
7. Components display state and raise intents. They do not own business state.
8. A shared or generic component never owns feature state. It receives data through `input()` and emits through `output()`.
9. Convert API shapes to view shapes once, at the service boundary. Components never see raw DTOs.
10. Never subscribe in a component and store the result in a field. Use `toSignal()` or the `async` pipe.
11. One status union per data source. Never a `loading` boolean next to an `error` boolean.
12. The owner derives the loading view state. Components never keep their own copy of it.

## Loading state

Every independent data source has one status, owned next to its data.

```ts
type LoadStatus = 'idle' | 'loading' | 'success' | 'error';
```

- Two booleans allow impossible states (loading and failed at once). Use the single union.
- "No data yet" is `null`. An empty list means loaded and empty.
- The owner derives one view state with `computed()`: `idle`, `loading` (no data yet), `error`, `empty`, `content`. A refresh (loading while data exists) stays `content`, and `isRefreshing` is a separate `computed()`.
- The template switches on the view state. Skeletons (`skills/ui`) show only for `loading`.
- A section component receives the view state through `input()`. The container reads the owner. One shared `LoadView` type keeps every store and section in step.
- Each independent source has its own status and its own skeleton region. One slow source never blocks the rest of the screen.
- A save or submit is an action, not a data source. Give it its own status (for example `saveStatus`) and show it on the control, not as a skeleton.
- With `resource()` / `httpResource()`, map its status and value signals onto the same view state. Check the names for the installed version.
- When an error arrives while data exists, the spec decides whether the data stays visible. Ask.

## Patterns

Name one in the Pattern line (`AGENTS.md` section 2). Use only these.

| Problem | Pattern | Do not use when |
|---|---|---|
| Several components share state and actions | Service-with-signals store | one component uses it |
| Components should not know about HTTP, caching, and mapping | Facade (one service over several) | the service wraps one simple call |
| API shape differs from the shape the UI needs | Adapter (a mapping function or class at the boundary) | the shapes already match |
| Behavior is chosen at runtime (search mode, sort, source) | Strategy (token + implementations) | there is a single behavior |
| A state service needs per-app settings | Provider Factory `provideX(config)` | the settings never vary |
| Optional capabilities of a configurable service | Feature pattern `withX()` | there is one fixed capability |
| React to changes | Observer: signals and RxJS already are this | never build your own event bus |
| Show loading, error, empty, and content for a data source | Status union + derived view state | the data is static or synchronous |

Confusable pairs: Adapter changes a shape; Facade hides several services; Strategy swaps behavior chosen from outside.

## Output before code

Write this block, then the code:

```text
State: <name>
Category: <from table>
Owner: <path>
Writers: <who>   Readers: <who>
Lifetime: <scope>
Mechanism: <signal / computed / linkedSignal / resource / ...>
Loading: <status union and derived view state, or "none - synchronous data">
Pattern: <name or "No pattern: ...">
```

## Smells to flag

- Two places hold the same data.
- `effect()` that sets a signal.
- `BehaviorSubject` in new code when signals are available.
- A component calling `HttpClient` directly.
- A shared component holding feature data.
- An `isLoading` boolean in a component.
- `loading` and `error` booleans side by side.

## References

Read `references/state-patterns.md` only when you are about to write the code for a row above. The examples there use placeholders; fill them only from FOUND or GIVEN facts.
