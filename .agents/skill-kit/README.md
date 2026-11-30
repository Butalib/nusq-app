# Skill Kit

One set of instructions for Angular and Ionic projects, usable across tools.

## Contents

- `AGENTS.md` - rules that apply to every task (Grounding Contract, Pattern Contract, routing).
- `CLAUDE.md` - one line that points Claude Code at `AGENTS.md`.
- `skills/` - `project-context`, `state`, `architecture`, `ui`, `implementation`, `verify`, `plan`.
- `tools/validate_skills.py` - run after editing any skill.
- `tools/install.py` - copy the kit into a project.

## Use in a new project

1. `python tools/install.py <project path>`
2. Install `ui-ux-pro-max` for the tools you use (see `skills/ui/references/design-lookup.md`).
3. Ask the agent to run `project-context`. It writes `PROJECT_CONTEXT.md` with sourced facts.
4. Answer its UNKNOWN questions once.

The kit never carries project facts. They live only in each project's `PROJECT_CONTEXT.md`.

## Change the kit

Edit here, run `python tools/validate_skills.py .`, then re-run `install.py --force` in each project.
