#!/usr/bin/env python3
"""Print verified facts about a project. Usage: python discover.py [project_root]

Read-only. Prints only what it can observe; anything absent is reported as absent.
"""
import json
import os
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(sys.argv[1] if len(sys.argv) > 1 else ".").resolve()
SKIP = {"node_modules", "dist", "www", "android", "ios", "coverage", "build", "out"}
MAX_BYTES = 300_000


def walk():
    for dirpath, dirnames, filenames in os.walk(ROOT):
        dirnames[:] = [d for d in dirnames if d not in SKIP and not d.startswith(".")]
        for name in filenames:
            yield Path(dirpath) / name


FILES = sorted(walk())


def rel(p):
    return p.relative_to(ROOT).as_posix()


def read(p):
    try:
        if p.stat().st_size > MAX_BYTES:
            return ""
        return p.read_text(encoding="utf-8", errors="ignore")
    except OSError:
        return ""


def section(title):
    print(f"\n== {title} ==")


section("Root")
print(f"root: {ROOT}")
try:
    out = subprocess.run(["git", "-C", str(ROOT), "rev-parse", "--short", "HEAD"],
                         capture_output=True, text=True, timeout=10)
    print(f"git commit: {out.stdout.strip()}" if out.returncode == 0 else "git commit: none")
except (OSError, subprocess.SubprocessError):
    print("git commit: none")

section("package.json")
pkg_path = ROOT / "package.json"
if pkg_path.exists():
    pkg = json.loads(read(pkg_path) or "{}")
    deps = {**pkg.get("dependencies", {}), **pkg.get("devDependencies", {})}
    print(f"name: {pkg.get('name', 'UNKNOWN')}")
    print("scripts:")
    for k, v in pkg.get("scripts", {}).items():
        print(f"  {k}: {v}")
    interesting = re.compile(
        r"^(@angular/(core|cli|router|forms)|@ionic/.*|@capacitor/(core|cli)|rxjs|typescript|zone\.js|"
        r"@ngrx/.*|@ngneat/.*|tailwindcss|sass|jest|vitest|karma|jasmine-core|@playwright/test|"
        r"cypress|eslint|prettier|angular-eslint|@angular-eslint/.*)$")
    print("key dependencies:")
    for name in sorted(deps):
        if interesting.match(name):
            print(f"  {name}: {deps[name]}")
else:
    print("package.json: NOT FOUND at root")

section("Config files present")
names = ["angular.json", "ionic.config.json", "capacitor.config.ts", "capacitor.config.json",
         "capacitor.config.js", "tsconfig.json", "tsconfig.app.json", "tsconfig.spec.json",
         "tailwind.config.js", "tailwind.config.ts", "eslint.config.js", "eslint.config.mjs",
         ".eslintrc.json", ".prettierrc", "karma.conf.js", "jest.config.js", "jest.config.ts",
         "vitest.config.ts", "playwright.config.ts", "cypress.config.ts"]
found = [n for n in names if (ROOT / n).exists()]
print(", ".join(found) if found else "none of the checked names")

section("tsconfig path aliases")
ts = ROOT / "tsconfig.json"
if ts.exists():
    raw = re.sub(r"/\*.*?\*/", "", read(ts), flags=re.S)
    raw = re.sub(r"(?m)^\s*//.*$", "", raw)
    try:
        paths = json.loads(raw).get("compilerOptions", {}).get("paths", {})
        for k, v in paths.items():
            print(f"  {k} -> {v}")
        if not paths:
            print("none")
    except json.JSONDecodeError:
        print("could not parse tsconfig.json (comments or trailing commas)")
else:
    print("tsconfig.json: NOT FOUND")

section("Structure")
app_root = next((ROOT / c for c in ("src/app", "src") if (ROOT / c).is_dir()), None)
if app_root:
    print(f"app root: {rel(app_root)}")
    for dp, dns, fns in os.walk(app_root):
        dns[:] = sorted(d for d in dns if d not in SKIP and not d.startswith("."))
        depth = len(Path(dp).relative_to(app_root).parts)
        if depth <= 3:
            n = sum(1 for f in fns if f.endswith((".ts", ".html", ".scss", ".css")))
            if depth:
                print(f"{'  ' * depth}{Path(dp).name}/  ({n} source files)")
else:
    print("no src/ directory found")

section("Observed conventions (counts)")
ts_files = [p for p in FILES if p.suffix == ".ts" and not p.name.endswith(".spec.ts")]
html_files = [p for p in FILES if p.suffix == ".html"]
counts = {k: 0 for k in [
    "@NgModule", "standalone: false", "signal(", "computed(", "linkedSignal(", "BehaviorSubject",
    "inject(", "constructor(private", "constructor(public", "@Input(", "input(", "input.required(",
    "@Output(", "output(", "OnPush", "InjectionToken", "takeUntilDestroyed", "ionViewWillEnter"]}
for p in ts_files:
    t = read(p)
    for k in counts:
        counts[k] += t.count(k)
ctrl = {"@if (": 0, "@for (": 0, "*ngIf": 0, "*ngFor": 0}
for p in html_files:
    t = read(p)
    for k in ctrl:
        ctrl[k] += t.count(k)
for k, v in {**counts, **ctrl}.items():
    print(f"  {k!r}: {v}")
print(f"  spec files: {sum(1 for p in FILES if p.name.endswith('.spec.ts'))}")
PROVIDE_RE = re.compile(r"export function provide[A-Z]\w*")
provide_count = sum(len(PROVIDE_RE.findall(read(p))) for p in ts_files)
print(f"  provideX functions defined: {provide_count}")

section("Building blocks by file suffix (max 40 each)")
for suffix in ("service", "store", "mapper", "adapter", "facade", "guard", "interceptor",
               "resolver", "pipe", "directive", "providers", "tokens", "config"):
    hits = [rel(p) for p in ts_files if re.search(rf"\.{suffix}\.ts$", p.name)]
    if hits:
        print(f"{suffix} ({len(hits)}):")
        for h in hits[:40]:
            print(f"  {h}")

section("Loading placeholders")
sk_files = [rel(p) for p in FILES if re.search(r"skeleton|shimmer", p.name, re.I)]
print("files named skeleton/shimmer:", ", ".join(sk_files[:20]) if sk_files else "none")
print("ion-skeleton-text usages in templates:", sum(read(p).count("ion-skeleton-text") for p in html_files))

section("Shared / core style folders")
SHARED_NAMES = {"shared", "core", "common", "ui", "components", "lib", "layout"}
shared_dirs = []
for dp, dns, _ in os.walk(ROOT):
    dns[:] = sorted(d for d in dns if d not in SKIP and not d.startswith("."))
    if Path(dp).name in SHARED_NAMES:
        shared_dirs.append(Path(dp))
for p in shared_dirs:
    kids = sorted(c.name for c in p.iterdir() if not c.name.startswith("."))[:25]
    print(f"{rel(p)}: {', '.join(kids)}")

section("Token / theme files (contain :root or custom properties)")
styles = [p for p in FILES if p.suffix in (".scss", ".css")]
tokens = [rel(p) for p in styles if re.search(r":root|:host\s*{[^}]*--", read(p))]
print("\n".join(tokens[:30]) if tokens else "none found")

section("RTL signals")
rtl_hits = sum(1 for p in html_files + styles + ts_files
               if re.search(r'dir=["\']rtl|\[dir\]|margin-inline|padding-inline|inset-inline', read(p)))
print(f"files mentioning dir=rtl / logical properties: {rtl_hits}")
