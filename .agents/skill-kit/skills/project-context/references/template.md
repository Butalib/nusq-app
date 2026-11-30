# Project Context

Discovered: <date> (<commit short hash, or "no git">)
Every line carries its source. `UNKNOWN` means it must be asked, not guessed.

## Stack
- Framework and version: <name version> (package.json)
- Mobile shell: <Ionic / Capacitor versions, or "none"> (package.json)
- Language and strictness: <TypeScript version, strict flags> (tsconfig.json)
- State libraries in dependencies: <list or "none"> (package.json)
- Styling: <SCSS / CSS / Tailwind> (<config path>)

## Commands
- Build: <script> (package.json)
- Lint: <script or UNKNOWN> (package.json)
- Test: <script or UNKNOWN> (package.json)

## Structure
- App root: <path>
- Top-level folders: <path - purpose observed from contents>
- Path aliases: <alias -> target> (tsconfig.json)

## Shared and core code
- <path> - <what it contains, observed>

## Existing building blocks
- Generic components: <path - what it does>
- Services and stores: <path - what it owns>
- Mappers/adapters, guards, interceptors: <path>
- Providers and injection tokens: <path>
- Skeleton / loading placeholder: <path, or "none found"> (and whether `ion-skeleton-text` is used)

## Conventions (seen in 2+ files)
- File naming: <pattern> (<path 1>, <path 2>)
- Component style: <standalone? signals? control flow? OnPush?> (<path 1>, <path 2>)
- Class/selector prefix: <prefix> (<path>)
- Template and style conventions: <class naming, token use> (<path 1>, <path 2>)

## Styling and tokens
- Token and theme files: <path>
- RTL/LTR handling: <observed or UNKNOWN> (<path>)

## UNKNOWN (ask the user)
- <question>
