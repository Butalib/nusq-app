---
name: verify
description: Check finished work before reporting it - audit every path, name, and value used against FOUND or GIVEN sources, run the project's build, lint, and tests, check the state, architecture, HTML, and accessibility rules, and report exactly what was and was not verified. Use after any implementation, before telling the user a task is done, and when reviewing existing code or a pull request.
---

# Verify

Never write "works", "passes", or "done" for something you did not run or read.

## 1. Grounding audit

List every file path, identifier, endpoint, field, class, token, and asset you introduced or referenced. Tag each one:

- FOUND (path)
- GIVEN (the user said it)
- NEW (created in this change)

Anything else is removed, or turned into a question.

## 2. Run

Use the commands recorded in `PROJECT_CONTEXT.md` (from `package.json` scripts). Order: type-check or build, lint, unit tests. A command that cannot run here is reported as `Not run: <reason>`. Never infer a pass.

For every new or changed template, run `python <this skill's folder>/scripts/check_skeletons.py --changed` (or pass the files). A template it lists has no loading branch: fix it, or mark an all-fixed template with `<!-- skeleton: none (<reason>) -->`. The script checks presence only. You still check each content element yourself.

Tests to add:

- Pure logic (mappers, stores, guards): unit tests.
- A configurable component: test it with two different configs.
- Do not test the framework itself.

## 3. Checklists (only the ones the change touched)

**State** - one owner; no duplicate copy; read-only exposure; derived values use `computed()`; no `effect()` that copies state; one status union per data source (no `loading` plus `error` booleans); no `isLoading` copy in a component.

**Architecture** - placement rule named; imports obey the dependency rules; no cycle; consumers of any changed shared API listed.

**UI and HTML** - contract rules 1-15 from `skills/ui`; every class and token exists or is listed as new; no inline style; loading, empty, and error states present; every content element has a skeleton of the same size (no layout shift); a template without a loading branch FAILS verification; skeletons shown only before the first data arrives; region `aria-busy`, skeleton `aria-hidden`; shimmer off under reduced motion.

**Accessibility**
- Everything reachable and operable by keyboard, with visible focus.
- Every control and icon-only button has an accessible name.
- Text contrast at least 4.5:1 (3:1 for large text).
- Touch targets at least 44x44px.
- Error text is associated with its field.
- `prefers-reduced-motion` respected.
- Custom widgets follow their APG pattern.
- Logical properties used, so RTL works.

**Async and errors** - stale requests handled; no unhandled promise; failure shown to the user.

## 4. Report

```text
Verified: <what, and how>
Not verified: <what, and why>
UNKNOWN still open: <questions>
```

Do not list assumptions. An assumption is a MISSING fact: ask instead.

## Reviewing existing code

Apply the same checklists. Report findings in three groups: breaks a rule, smell, nit. One line each, with the path.
