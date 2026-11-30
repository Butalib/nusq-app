---
name: architecture
description: Decide where code belongs and how modules depend on each other - feature versus shared versus core placement, layer boundaries, when to extract a reusable component or service, coupling and cohesion checks, and how to extend existing code without breaking it. Use before creating a new file, folder, service, or shared component; when moving code; when two features start importing each other; or when a change touches more than one feature.
---

# Architecture

## Gate

Read the project's real structure from `PROJECT_CONTEXT.md`. Missing -> use `skills/project-context`. The layer names below are generic. Map them to the project's own folders. If the project has no recognizable structure, ask which to adopt. Offer: feature folders + shared + core.

## Placement (first match wins)

1. Used by one feature -> that feature's folder.
2. Used by two or more features today, with no feature knowledge inside -> shared.
3. App-wide singleton (session, config, interceptors) -> core.
4. Used by one feature but generic in shape -> build it in the feature. Extract when a second real consumer appears.

"Used by" means consumers you FOUND by search, not consumers you predict.

## Dependency rules

- feature -> shared, core: allowed.
- shared -> feature: forbidden.
- core -> feature: forbidden.
- feature -> another feature: forbidden. Use a shared service, the router, or extract the common part.
- component -> service -> data access. A component never calls `HttpClient`.
- An import cycle is always a bug.

## Shared test (all four must be true)

1. No feature-specific names, types, or business rules inside.
2. It is configured from outside (`input()`, a config object, a DI token), never by editing it.
3. It has at least two consumers, FOUND.
4. It has one reason to change.

Any failure -> it stays in the feature.

## Flags

- One change needs edits in three or more unrelated files -> coupling.
- One file mixes UI, data access, and mapping -> low cohesion.
- An import path climbs across features (`../../other-feature/`) -> boundary breach.
- A generic component contains `if (feature === 'x')` -> a feature leaked in. Replace it with config or a Strategy.

## Extending without breaking

- Prefer adding a config option, a new Strategy implementation, or a new provider over editing branching logic.
- Before changing the public signature of a shared thing, search for its consumers, list them, and get the user's consent.
- SOLID, applied here: S - one reason to change. O - extend by config or strategy. L - implementations are interchangeable behind one token. I - small tokens and interfaces. D - depend on tokens, not concrete classes.

## Patterns

Name one in the Pattern line (`AGENTS.md` section 2). Use only these. State and UI patterns live in `skills/state` and `skills/ui`.

| Problem | Pattern | Do not use when |
|---|---|---|
| Callers should not know about several collaborating services | Facade | it wraps one simple call |
| Foreign shape (API, library) differs from what the code needs | Adapter | the shapes already match |
| Behavior chosen at runtime | Strategy (DI token + implementations) | there is one behavior |
| Which implementation to create depends on a type | Factory Method (a factory function or token factory) | the type never varies |
| Cross-cutting behavior around calls (auth header, logging, retry) | Decorator, as an HTTP interceptor | the behavior belongs to one call |
| A library or feature needs per-app settings | Provider Factory `provideX(config)`, plus `withX()` for optional capabilities | the settings never vary |
| Data access for one kind of entity hidden behind one class | Repository | there is a single call site |

Confusable pairs: Adapter changes a shape; Facade hides several services; Proxy stands in for one object and controls access to it. Strategy is chosen from outside; State changes itself.

## Output (write before code)

```text
Change: <what>
Placement: <path> (layer: feature | shared | core)
Why: <placement rule number>
Consumers: <FOUND paths, or "none yet">
Imports added: <list> - allowed by the dependency rules? yes | no
Pattern: <name, or "No pattern: ...">
```
