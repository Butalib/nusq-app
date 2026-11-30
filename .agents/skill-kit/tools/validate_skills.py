#!/usr/bin/env python3
"""Validate skills before use. Usage: python tools/validate_skills.py [root]"""
import re, sys
from pathlib import Path

root = Path(sys.argv[1] if len(sys.argv) > 1 else ".")
MAX_SKILL_LINES = 150
errors = []

def err(path, msg):
    errors.append(f"{path}: {msg}")

for skill_md in sorted(root.glob("skills/*/SKILL.md")):
    d = skill_md.parent
    text = skill_md.read_text(encoding="utf-8")
    lines = text.splitlines()
    m = re.match(r"^---\n(.*?)\n---\n", text, re.S)
    if not m:
        err(skill_md, "missing frontmatter"); continue
    fm = dict(re.findall(r"^(\w[\w-]*):\s*(.*)$", m.group(1), re.M))
    if set(fm) - {"name", "description"}:
        err(skill_md, f"unexpected frontmatter keys: {sorted(set(fm)-{'name','description'})}")
    if fm.get("name") != d.name:
        err(skill_md, f"name '{fm.get('name')}' != folder '{d.name}'")
    if not re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", fm.get("name", "")):
        err(skill_md, "name must be lowercase-hyphen")
    desc = fm.get("description", "")
    if not desc or len(desc) > 1024:
        err(skill_md, f"description missing or >1024 chars ({len(desc)})")
    if len(lines) > MAX_SKILL_LINES:
        err(skill_md, f"{len(lines)} lines > {MAX_SKILL_LINES}")
    for f in [skill_md, *d.glob("references/*.md")]:
        t = f.read_text(encoding="utf-8")
        if len(re.findall(r"^```", t, re.M)) % 2:
            err(f, "unbalanced code fences")
        if "CLAUDE_PLUGIN_ROOT" in t:
            err(f, "tool-specific variable CLAUDE_PLUGIN_ROOT")
    for ref in re.findall(r"`(references/[\w./-]+)`", text):
        if not (d / ref).exists():
            err(skill_md, f"referenced file missing: {ref}")

agents = root / "AGENTS.md"
if agents.exists():
    t = agents.read_text(encoding="utf-8")
    if len(re.findall(r"^```", t, re.M)) % 2:
        err(agents, "unbalanced code fences")
    for s in re.findall(r"`(skills/[\w-]+)`", t):
        if not (root / s / "SKILL.md").exists():
            err(agents, f"routes to missing skill: {s}")

if errors:
    print("FAIL"); print("\n".join(errors)); sys.exit(1)
print("OK")
