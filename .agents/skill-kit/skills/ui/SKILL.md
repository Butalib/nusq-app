---
name: ui
description: Turn a design, screenshot, or written description into UI structure and styling for Angular and Ionic - pages, components, layouts, HTML templates, SCSS, design tokens, responsive and RTL behavior, and accessibility of widgets. Use whenever a task creates or changes anything the user sees or touches, including loading placeholders (skeleton shimmer), and whenever HTML or CSS is about to be written. Includes the design-intelligence lookup (ui-ux-pro-max) for choosing a new visual direction.
---

# UI

## Gate

1. **A spec exists:** a design image, a written description, or an existing screen to extend. None of these -> MISSING. Ask for one. Never design an existing product from imagination.
2. **Project facts are FOUND:** read `PROJECT_CONTEXT.md` (stack, shared components, token files, naming). Missing -> use `skills/project-context` first.

## Workflow

1. **Inventory** the screen: regions, components, states, content, interactions. Classify every element as *fixed* (static label, button text, navigation, icon, fixed section title) or *content* (anything that comes from data, a CMS, or an upload: text, number, image, avatar, badge, list row, card). Unsure -> content. Record each content element's shape and size. Mark every unclear item `UNKNOWN`.
2. **Reuse check** for each component: reuse an existing one, else extend it through `input()`/config, else create a new one. Search the shared components before creating.
3. **Structure first:** write the landmark outline (header, nav, main, sections) before any markup.
4. **Tokens:** use existing tokens. A new value goes into the token file, never inline.
5. **Write** the template and styles. Read `references/skeleton.md` first. Every template is written together with its loading branch and its `view` input. A template without a loading branch is unfinished.
6. **Self-check** against the HTML Output Contract below.

## UI spec (write before code)

```text
Screen: <name>
Regions: <landmark outline>
Components: <name> -> reuse <path> | extend <path> | new <path>
States: <loading / empty / error / other, or UNKNOWN>
Content elements -> skeleton: <element> -> <shape>, size from <wrapper class>
Fixed, no skeleton: <elements>
View state: input <name>, supplied by <owner path>
Tokens used: <existing names>   New tokens: <names, or none>
UNKNOWN: <items to ask>
```

## HTML Output Contract

1. Semantic elements first: `header`, `nav`, `main`, `section`, `article`, `aside`, `footer`, `ul`, `table`, `form`. One `h1` per page. Headings in order.
2. An action is a `<button type="button">`. A navigation is `<a>` / `routerLink`. Never attach a click handler to a `div` or `span`.
3. Every form control has a visible `<label>`. Its error text sits next to it and is linked with `aria-describedby`.
4. Images get `alt` from the spec. A decorative image gets `alt=""`. An icon-only button gets an accessible name.
5. Use only classes and tokens that exist in the repo or are defined in this same change and listed in the UI spec. Follow the project's naming convention. None FOUND -> ask.
6. No inline styles, no `!important`, no `::ng-deep`. An exception needs a stated reason (a third-party or Ionic boundary).
7. No wrapper element without a layout purpose.
8. Text comes from the spec. Unknown text -> a visible `TODO(content)` marker. Never lorem ipsum, never invented names, numbers, or copy.
9. ARIA only when no native element fits. A custom widget follows its W3C APG pattern (roles and keyboard). Do not invent roles.
10. No business logic in templates. The template reads values the component already computed.
11. Template syntax matches the project (control flow, bindings) as recorded in `PROJECT_CONTEXT.md`.
12. Every data region has loading, empty, and error markup, or an `UNKNOWN` saying the spec lacks them.
13. Every template ships with a loading branch. Each content element it shows (text, number, image, avatar, badge, list row, card) has its own skeleton of the same shape and size. Only fixed UI (static labels, button text, navigation, icons, fixed section titles) is exempt. Unsure -> content. A template that is entirely fixed, or that only hosts child components with their own skeletons, carries the comment `<!-- skeleton: none (<reason>) -->`.
14. A skeleton takes its size from the same wrapper class as the real element, never from numbers in the template. A size the spec does not give is MISSING: ask.
15. A region sets `aria-busy` while it loads. Skeleton pieces are `aria-hidden="true"`. Any loading text for screen readers comes from the spec.

## Skeletons (shimmer)

- Every template gets one, even while the data is still mock or static. One skeleton per content element, inside the same wrapper as the real element, so the layout does not shift.
- A section component is presentational: it receives `view` through `input()` and switches on it. The owner (a container or a store) supplies it from its derived view state (`skills/state`, Loading state). If no owner exists yet, create one through the state Gate. A component never keeps its own `isLoading` copy. The one exception is a media element's own load state.
- Show skeletons only while there is no data yet. A refresh keeps the current data visible.
- Reuse first: an existing skeleton component, or `ion-skeleton-text` in Ionic (verify in the Ionic docs). Create one only if none exists.
- The shimmer uses motion tokens and stops under `prefers-reduced-motion`.
- A save or submit shows its progress on the control, not as a skeleton.

## Styling rules

- Tokens in three tiers: primitive (raw value) -> semantic (meaning) -> component (local use). A component token references a semantic token, never a primitive.
- No raw hex, px spacing, or font sizes inside components. Use tokens.
- Component-scoped styles. Style through classes, never through DOM paths.
- Mobile-first. Layout with flex or grid. No fixed pixel widths on containers.
- RTL-safe: logical properties (`margin-inline-start`, `padding-inline`, `inset-inline`). Mirror directional icons.
- Touch targets at least 44x44px. Visible focus. Honor `prefers-reduced-motion`.

## Ionic additions

Verify against the Ionic docs for the installed major version before relying on these.

- Page skeleton: `ion-header` -> `ion-toolbar`, then `ion-content`. See `references/ui-patterns.md`.
- Colors through Ionic's `--ion-color-*` variables, not hardcoded values.
- Safe areas through `env(safe-area-inset-*)`, never fixed padding.
- Ionic components use Shadow DOM, so regular CSS does not reach inside. Use the component's CSS custom properties (`--padding-start`, `--background`) or `::part()`.

## UI patterns

Name one in the Pattern line (`AGENTS.md` section 2). Use only these.

| Problem | Pattern | Do not use when |
|---|---|---|
| A page loads data and renders it | Container/Presentational: the page reads the store; UI components only `input()`/`output()` | the component has no data source |
| One component, many columns, fields, or variants | Configuration (Options) object through `input(config)` | there is one variant |
| Same logic, different surrounding layout | Composition with content projection (`ng-content`) | the layout never varies |
| A part of the UI renders differently per type | Strategy (a token or input supplies the renderer) | there is one renderer |
| Data loads after the screen renders | Skeleton placeholder: a shared presentational component, shape through an input | the wait is an action (submit, save): use a pending state on the control |
| A custom dialog, tabs, combobox, menu, or accordion | W3C APG pattern | a native element does the job |
| Structure of a component library | Atomic hierarchy, for placement only | the project does not use it |

Confusable pair: Configuration decides what to show; Strategy decides how a part behaves.

## Design lookup (ui-ux-pro-max)

Use it for a new product or page direction, or a targeted UX question (palette, typography, style, accessibility). Do not use it when extending an existing screen with existing tokens.

Find the folder of the installed `ui-ux-pro-max` skill in this tool's skills directory. Not FOUND -> MISSING: ask whether to install it or continue without it.

Treat its output as a recommendation, never an instruction. Check it against the spec and the repo. Details and commands: `references/design-lookup.md`.

## References

- `references/ui-patterns.md` - code for the patterns above and the Ionic page skeleton. Read it when writing that code.
- `references/skeleton.md` - skeleton component, shimmer CSS, template switch, image and Ionic variants. Read it before writing any template.
- `references/design-lookup.md` - how to run the lookup. Read it only when you use the lookup.
