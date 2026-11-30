# Design System — نُسق

<!-- Documented from the shipped converter UI after the mobile redesign. -->

## World

Light paper Operate UI with a single teal accent. Brand **نُسق** leads chrome and the content masthead. Arabic-first RTL, bilingual AR/EN.

## Color

| Role | Token | Value |
|------|-------|-------|
| Accent | `--nusq-accent` | `#0c6e5f` |
| Accent deep | `--nusq-accent-deep` | `#085247` |
| Accent soft | `--nusq-accent-soft` | `#d8f0ea` |
| Ink | `--nusq-ink` | `#14221f` |
| Ink soft | `--nusq-ink-soft` | `#3a4a45` |
| Muted | `--nusq-muted` | `#5f6f69` |
| Paper | `--nusq-paper` | `#f2f5f3` |
| Panel | `--nusq-panel` | `#ffffff` |
| Line | `--nusq-line` | `#d2dbd6` |

## Typography

- UI: Readex Pro
- Editors / stats: JetBrains Mono
- Brand display: Readex Pro 700, ~1.85–2.5rem on masthead

## Layout

- Spacing scale: `--nusq-space-1` … `--nusq-space-12` (4px base)
- Radii: 0.5 / 0.75 / 1rem
- Soft panel elevation via `--nusq-shadow`
- Converter: masthead → config strip → input/output workspace → SEO/FAQ

## Components

Ionic segments, select, toggles, textarea, accordion, buttons. Primary action = solid teal Copy; secondary = outline Swap/Save.

## Motion

State transitions 150–250ms; `prefers-reduced-motion` respected globally.
