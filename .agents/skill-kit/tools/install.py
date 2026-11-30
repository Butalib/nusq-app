#!/usr/bin/env python3
"""Install this skill kit into a project.

Usage: python tools/install.py <project_dir> [--targets claude,cursor,copilot,agents] [--force]

Copies skills/* into each target's skills folder and AGENTS.md / CLAUDE.md into the
project root. Existing files are kept unless --force is given. PROJECT_CONTEXT.md is
never touched. Folder names per tool can change: check each tool's docs.
"""
import argparse
import shutil
import sys
from pathlib import Path

KIT = Path(__file__).resolve().parent.parent
TARGETS = {
    "claude": ".claude/skills",    # Claude Code
    "cursor": ".cursor/skills",    # Cursor
    "copilot": ".github/skills",   # VS Code / GitHub Copilot
    "agents": ".agents/skills",    # Codex and Zed (project level)
    "codex": ".codex/skills",      # alternate Codex location used by some tools
}

ap = argparse.ArgumentParser()
ap.add_argument("project")
ap.add_argument("--targets", default="claude,cursor,copilot,agents")
ap.add_argument("--force", action="store_true")
args = ap.parse_args()

project = Path(args.project).resolve()
if not project.is_dir():
    sys.exit(f"not a directory: {project}")

names = [t.strip() for t in args.targets.split(",") if t.strip()]
unknown = [t for t in names if t not in TARGETS]
if unknown:
    sys.exit(f"unknown targets: {unknown}. valid: {sorted(TARGETS)}")


def copy_file(src, dst):
    if dst.exists() and not args.force:
        print(f"kept    {dst.relative_to(project)}")
        return
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(src, dst)
    print(f"wrote   {dst.relative_to(project)}")


for fname in ("AGENTS.md", "CLAUDE.md"):
    copy_file(KIT / fname, project / fname)

for name in names:
    for skill in sorted((KIT / "skills").iterdir()):
        if not skill.is_dir():
            continue
        for src in skill.rglob("*"):
            if src.is_file():
                copy_file(src, project / TARGETS[name] / skill.name / src.relative_to(skill))

print("\nNext: ask the agent to run the project-context skill to create PROJECT_CONTEXT.md.")
