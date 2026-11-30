---
name: implementation
description: Write or change Angular and Ionic code - components, services, templates, routing, guards, interceptors, providers - in the project's own style, with the smallest correct change. Use for any coding task once the state, architecture, and ui decisions are made, and for naming, framework timing (change detection, Ionic page lifecycle), async and error handling, and refactors.
---

# Implementation

## Preconditions (all must hold, else go back)

- `PROJECT_CONTEXT.md` is read. The stack and version are FOUND.
- State is involved -> the `state` Gate is done.
- A new file is involved -> the `architecture` Placement block is done.
- UI is involved -> the `ui` spec block is done.
- The Pattern line is written.
- `PLAN.md` exists -> work only on its current step, and keep the plan updated.

## Order of work

1. **Read the neighbors:** open the two closest existing files of the same kind. Copy their conventions: naming, structure, imports.
2. **Smallest change** that satisfies the request. No drive-by refactors, no renames, no new dependencies unless the user agrees.
3. **Write the file path and layer** before every code block.
4. **Hand over to `verify`** before you report the work as done. UI work is finished only when every template has its loading branch.

## Follow the project first

Conventions recorded in `PROJECT_CONTEXT.md` beat the defaults below. A default applies only where the project has no convention and the installed version supports it.

## Defaults (when the project has no convention)

Before using an API, confirm it exists in the installed version: search `node_modules/@angular/core` for the exported name. If it is absent, use what the project already uses.

- Standalone components, `inject()`, `ChangeDetectionStrategy.OnPush`.
- Signals for local state. `input()` / `output()` for component I/O.
- Built-in control flow (`@if`, `@for`) in templates.
- Typed forms. No `any`. No `// @ts-ignore` without a written reason.

## Naming

- Follow the project's convention, seen in two or more files. None FOUND -> ask. Do not impose one.
- Names say what a thing is or does: nouns for components and services, verbs for methods, `is` / `has` / `can` for booleans.
- No abbreviation the project does not already use.

## Async and errors

- Every async action handles loading, success, and failure. Status follows `skills/state` (Loading state) and the placeholders follow `skills/ui` (Skeletons). The user-facing error text comes from the spec. Missing -> ask.
- Cancel stale requests (latest wins).
- Clean up subscriptions with `takeUntilDestroyed` or turn the stream into a signal with `toSignal`.
- No fire-and-forget promise without a `catch`.

## Ionic runtime

Verify against the Ionic docs for the installed major.

- Pages stay alive in a navigation stack, so `ngOnInit` runs once. Refresh data in the Ionic lifecycle hook for entering a page (`ionViewWillEnter`), not in `ngOnInit`.
- Going back returns to the earlier page with its state. Do not assume it was recreated.

## Forbidden

- Inventing endpoints, DTO fields, route paths, or environment keys.
- Business logic in templates or in shared components.
- Editing generated files.
- Calling `HttpClient` from a component.

## Patterns

Use the tables in `skills/state`, `skills/architecture`, and `skills/ui`. Do not add patterns that are not in them.
