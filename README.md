# نُسق · nusq (Ionic)

Free LTR/RTL text direction converter with Markdown preview — Ionic Angular + Capacitor.

Port of the vanilla [`nusq`](../nusq) web tool into a mobile-ready app shell.

## Features

- LTR ↔ RTL conversion with auto-detect
- BiDi mixed-run isolation (code, URLs, English inside Arabic)
- Unicode marks (RLM, RLE, isolates, …)
- Formatted Markdown preview
- AR / EN UI (`?lang=ar` / `?lang=en`)
- Runs locally — no upload, no account

## Project structure

Feature-based layout (`modules/` + `shared/`):

```text
src/app/
├── modules/
│   └── converter/          # BiDi + Markdown + converter page
├── shared/
│   ├── i18n/               # Locale dictionaries + I18nService
│   └── seo/                # Meta / JSON-LD sync
├── app.module.ts
└── app-routing.module.ts
```

## Quick start (web)

```bash
npm install
npm start
```

Open the printed local URL (usually `http://localhost:4200`).

## Production web build

```bash
npm run build
```

Output: `www/` (also used by Capacitor).

## Capacitor (Android / iOS)

```bash
npm run cap:sync
npm run cap:android   # Android Studio
npm run cap:ios       # Xcode (macOS)
```

- **appId:** `app.nusq.tool`
- **appName:** نُسق
- **webDir:** `www`

iOS folder is scaffolded; opening/building iOS requires macOS + Xcode.

## License

MIT — free to use, fork, and ship.
