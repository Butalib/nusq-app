---
name: project-context
description: Discover and record the facts of the current project - framework and versions, scripts, folder structure, shared and core code, existing components and services, observed conventions, token files - into PROJECT_CONTEXT.md with a source path for every fact. Use at the start of work in any new or unfamiliar project, when PROJECT_CONTEXT.md is missing or stale, before inventing any path, class name or convention, and whenever another skill needs a project fact that is not yet FOUND.
---

# Project Context

The other skills are project-independent. This skill is how a project's facts enter: it writes them to `PROJECT_CONTEXT.md` at the project root, each with a source path.

## Procedure

1. **If `PROJECT_CONTEXT.md` exists:** read it. Open three of the paths it cites and confirm they still say what the file claims. If any fails, treat that section as stale and redo it.
2. **Run discovery:** `python <this skill's folder>/scripts/discover.py <project root>`. Find this skill's folder in the tool's skills directory; do not assume its location. Treat the printed output as FOUND.
3. **Read what the script cannot know:** two or three representative files per kind (a feature component, a service, a shared component, a template, the routes, the app config).
4. **Write `PROJECT_CONTEXT.md`** from `references/template.md`.
5. **Report the UNKNOWN lines** as questions in the Grounding Contract format. Ask the most blocking three.

## Rules

- Record facts only. No "should", no recommendations.
- Every line ends with its source path in parentheses, or `(given)` when the user stated it.
- Record a convention only when you saw it in at least two files. Cite both.
- A fact you cannot source is written as `UNKNOWN`. Never fill it from habit or from a typical Angular project.
- Link to code by path. Do not paste code into the file.
- Never write secrets, tokens, or environment values.
- Keep the file under 120 lines. It is an index.

## When to refresh

- `package.json` dependencies changed.
- Folders were moved or renamed.
- A cited path no longer exists.
- The user says the project changed.

## Output

After writing the file, reply with: what was FOUND (one line per section), then the UNKNOWN questions.
