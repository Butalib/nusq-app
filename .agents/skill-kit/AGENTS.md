# Agent Rules

These rules apply to every task, in every tool. Skills add detail; they never override this file.

## 1. Grounding Contract

Every fact you rely on must be in exactly one of three states:

1. **FOUND** - you read it from the repo in this session (cite the path).
2. **GIVEN** - the user stated it in this conversation.
3. **MISSING** - neither.

For anything MISSING: **stop that part of the work and ask.** Do not guess, do not pick a "reasonable default", do not continue around it.

Never invent: file paths, class/service/component names, API endpoints, field names, CSS classes, design tokens, assets, library versions, or library APIs.

Before writing code, list the files you read. If you read none, you are not ready to write code.

Ask in this format, one question at a time (max 3 blocking questions per turn):

```text
Missing: <what>
Needed because: <what it blocks>
Options: <A / B / "tell me">
```

A choice that a skill rule fully determines is not missing. Do not ask about it.

## 2. Pattern Contract

Before writing code that adds structure (service, component, adapter, provider, store), state one line:

```text
Pattern: <name> | Solves: <the concrete problem> | Why not simpler: <reason>
```

If plain code is enough, write `No pattern: <what is used instead>`.

- Choose patterns only from the pattern table of the skill you are using.
- Do not name or apply a pattern that is not in a skill's table. Ask first.
- A pattern needs a real problem. Never add one for its own sake.

## 3. Output Discipline

- Architecture before code. State the file path and the layer before every code block.
- Create only the files the task needs.
- HTML: use only elements, classes, tokens and assets that exist in the spec or the repo. An unknown one is MISSING.
- HTML: semantic elements first. Use ARIA only when no native element fits.
- HTML: every template ships with its loading state in the same change: one skeleton for each content element. Read `skills/ui` (Skeletons) and `skills/state` (Loading state) before writing it. A template without a loading branch is unfinished.
- HTML: before the code, write the lines `Content elements -> skeleton: ...` and `Fixed, no skeleton: ...` from `skills/ui`.

## 4. Project Facts

Project facts live in `PROJECT_CONTEXT.md` at the project root. Read it first. If it is missing or stale, run `skills/project-context` before anything else.

## 5. Planning

A large task gets a plan first: a screenshot with several sections, a request with several parts, or anything you cannot finish and verify in one pass. Use `skills/plan`.

- At the start of any session, if `PLAN.md` exists with unfinished steps, read it and resume from it.
- Run one step per turn, then stop.
- Before any architecture, state-management, data, or project-shape decision, stop and ask the user with the trade-offs.

## 6. Skill Routing

Read the skill whose trigger matches the task. Read more than one when the task spans them.

| Task touches | Skill |
|---|---|
| Large task or multi-section screenshot: plan, steps, decisions | `skills/plan` |
| Project facts: stack, structure, conventions, existing code | `skills/project-context` |
| State: where data lives, who owns it, how it flows | `skills/state` |
| Placement: where code goes, boundaries, extraction | `skills/architecture` |
| Anything the user sees or touches: HTML, CSS, layout, tokens | `skills/ui` |
| Writing or changing code | `skills/implementation` |
| Finishing: checks, tests, accessibility, report | `skills/verify` |

Order for a feature: plan (if the task is large) -> project-context -> state and architecture and ui (as they apply) -> implementation -> verify.
