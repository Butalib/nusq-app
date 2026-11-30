---
name: plan
description: Break a large task into a written plan and execute it one small step at a time. Use whenever the user sends a big screenshot or design with several sections, a request with several parts, or any task too large to finish and verify in one pass, and at the start of any session when PLAN.md exists with unfinished steps. Keeps the plan in PLAN.md, brings architecture and state-management decisions to the user with trade-offs before building, and stops after each step so the chat can be compacted.
---

# Plan

The plan file is the memory. The chat gets compacted, and a screenshot may not survive it. Everything needed to continue lives in `PLAN.md` at the project root.

## When to plan

Plan when any of these is true:

- A screenshot or design shows more than one section.
- The request has several parts.
- You cannot finish and verify the work in one pass.

A single section or a small change needs no plan. Do it directly.

If `PLAN.md` exists with unfinished steps, read it and go to the Run loop. Never overwrite an unfinished plan. Ask: continue, replace, or add to it.

## Phase 1: write the plan (no code)

1. Read `PROJECT_CONTEXT.md`. Missing -> use `skills/project-context` first.
2. **Capture the source.** A screenshot lives only in the chat. Ask the user to save it inside the repo, and record that path in the plan. Never put it in a folder that ships with the build (for example `assets` or `public`). Offer a folder outside the build, and let the user choose.
3. **Write what you see, in text.** For every section: layout, elements, the visible text exactly as shown, which elements are content and which are fixed (`skills/ui`), sizes you can read, and every `UNKNOWN`. After compaction you cannot look at the image again. Each step must be executable from `PLAN.md` alone.
   - Transcribe visible text exactly, with its punctuation. Reading text from an image can go wrong, Arabic especially. Mark any doubtful word `UNKNOWN`.
   - A screenshot shows one viewport. The other viewports are `UNKNOWN`: take them from existing pages (FOUND) or ask.
   - Every link and button gets a target: FOUND in the repo, or `UNKNOWN`.
4. **Split into steps.** One step is one section or one concern, and it ends with something `verify` can check. A step that mixes a data model, a state owner, and a shared component is three steps. Build a coverage table: every region of the screenshot maps to one step, or to `exists: <path>` (top bar, nav, footer the layout already provides: read the code to prove it), or to `out of scope`. Order: foundations first (shared components, tokens, state owners), then sections top to bottom, then integration. For each step list: scope, detail, skills to apply, depends on, needs (open decisions or answers), done when.
5. **Collect decisions.** Walk every step and list each decision from the Decision gate below under Open decisions. Before you ask, check the tables in `state`, `architecture`, and `ui`. When a rule determines the answer, record it under Decisions as `by rule: <rule>` and do not ask.
6. **Show the user** the text transcript (ask for corrections), the coverage table, the step list (one line each), and the open decisions. Then stop. Wait for "go" or changes. Template: `references/plan-template.md`.

## Decision gate (any time, in any step)

A decision is a choice where a reasonable engineer could choose differently, and it is costly to reverse or it affects more than the current step. Examples:

- **Architecture:** shared or feature placement, a new layer or folder structure, a new dependency, a change to a shared API.
- **State management:** who owns a piece of state, store or component, a new mechanism, caching.
- **Data:** model shape, API contract, mapping.
- **Shape of the project:** navigation structure, tokens and theme, component library, a pattern that is not in a skill table, a departure from the project's conventions.

Behavior the design does not show (fake delays, dialogs, new routes, extra features) is a decision, never a default.

A choice that a skill rule fully determines is not a decision. Do not ask about it.

When you hit one, stop the step. Do not choose silently. Add it to Open decisions in `PLAN.md` and ask in this format:

```text
Decision: <what must be decided>
Why now: <what it blocks>
Option A: <what> | + <benefit> | - <cost>
Option B: <what> | + <benefit> | - <cost>
Recommendation: <A or B> because <reason>
Affects: <steps and files>
Reversible: <easy | costly, and why>
```

Two or three options. The question in chat and the entry in `PLAN.md` must say the same thing: quote the entry by its id. One decision per message, unless they are independent (at most three). After the answer, move it to Decisions with the choice and one line of reasoning, then continue. Do not reopen a recorded decision unless new facts appear.

## Run loop (one step per turn)

1. Read `PLAN.md`. Take the first unfinished step whose dependencies are done. Say which one.
2. Do it through the normal flow: state, architecture, ui as needed -> implementation -> verify.
3. Update `PLAN.md`: mark the step `[x]`, add one line to Log (what was done, files, verified or not verified), record any decision.
4. **Stop.** Do not start the next step. Run several steps in a row only when the user explicitly says so.

## End-of-step message

```text
Step <n>/<total> done: <name>. Verified: <what>. Not verified: <what, or none>.
Next: <step name>.
Compact now, then send: Continue PLAN.md
```

You cannot compact the chat yourself. The user does. Commands, from public documentation at the time of writing (check the tool's docs):

| Tool | Compact | Fresh chat |
|---|---|---|
| Claude Code | `/compact` (optional focus text) | `/clear` |
| Codex | `/compact`, then confirm | `/new` |
| Cursor CLI | `/summarize` (alias `/compress`) | `/clear` |
| Other tools | start a new chat | |

A fresh chat works as well as a compaction, because `PLAN.md` carries the state. Suggested focus text: `/compact keep only the PLAN.md path, the current step, and the decisions`.

## Keeping the plan honest

- Update `PLAN.md` before you report. Never mark a step done without `verify`.
- A new request in the middle becomes a new step. Never absorb it silently.
- A step that turns out bigger than planned: stop, split it in the plan, tell the user.
- All steps `[x]`: say so, then ask whether to keep or delete `PLAN.md`.
