#!/usr/bin/env python3
"""Flag templates that have no loading (skeleton) branch.

  check_skeletons.py --changed        every modified, staged, or new .html file known to git
  check_skeletons.py FILE.html ...    specific files

A template passes if it mentions a skeleton (for example <x-skeleton>, ion-skeleton-text)
or carries <!-- skeleton: none (reason) -->. This checks presence, not coverage of every element.
Exit code 1 when any template fails.
"""
import re
import subprocess
import sys
from pathlib import Path

HAS_SKELETON = re.compile(r"skeleton|shimmer", re.I)
EXEMPT = re.compile(r"<!--\s*skeleton:\s*none", re.I)
BUSY = re.compile(r"aria-busy", re.I)


def changed_files():
    out = subprocess.run(
        ["git", "status", "--porcelain", "--untracked-files=all", "--", "*.html"],
        capture_output=True, text=True)
    if out.returncode != 0:
        sys.exit("not a git repository: pass file paths instead")
    files = []
    for line in out.stdout.splitlines():
        status, path = line[:2], line[3:]
        if "D" in status:
            continue
        if " -> " in path:  # rename: keep the new path
            path = path.split(" -> ", 1)[1]
        p = Path(path.strip('"'))
        if p.name != "index.html":
            files.append(p)
    return files


args = sys.argv[1:]
if not args:
    sys.exit(__doc__)
files = changed_files() if args == ["--changed"] else [Path(a) for a in args]

failed = 0
for f in files:
    if not f.exists():
        print(f"SKIP (missing): {f}")
        continue
    text = f.read_text(encoding="utf-8", errors="ignore")
    if EXEMPT.search(text):
        print(f"ok (declared fixed): {f}")
    elif not HAS_SKELETON.search(text):
        print(f"NO SKELETON: {f}")
        failed += 1
    elif not BUSY.search(text):
        print(f"WARN no aria-busy: {f}")
    else:
        print(f"ok: {f}")
if not files:
    print("no changed templates")
sys.exit(1 if failed else 0)
