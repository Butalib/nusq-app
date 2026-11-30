# Medium Backend Structure Skill

**Use this skill whenever the user asks about project structure, folder layout, module organization, file placement, architecture decisions, or how to organize code in a project.**

---

## Core Principles

For medium backends (roughly 5–40 modules / bounded contexts):

1. **Modular / Feature-based** — Group by domain feature, not by technical layer at the top level.
2. **Single Responsibility** — Prefer many small, focused classes over fat services or controllers.
3. **Clear internal layering** inside each module.
4. **Shared kernel** only for truly cross-cutting concerns.

Avoid pure technical layering (`controllers/`, `services/`, `models/` at the root) — it becomes hard to navigate once the project grows.

---

## Recommended Top-Level Structure

```text
src/
├── modules/                     # Domain modules (preferred name)
│   ├── users/
│   ├── orders/
│   ├── payments/
│   ├── inventory/
│   └── ...
├── shared/                      # Truly shared / cross-cutting code only
│   ├── database/
│   ├── errors/
│   ├── guards/
│   ├── interceptors/
│   ├── filters/
│   ├── utils/
│   └── types/
├── config/
├── main.ts                      # or index.ts / app entry
└── app.module.ts                # or equivalent root module
```

Alternative acceptable names: `features/` instead of `modules/`.

---

## Canonical Layout Inside Each Module

```text
modules/orders/
├── orders.module.ts             # Module definition / DI wiring
├── orders.controller.ts         # Thin – HTTP / transport only
├── orders.service.ts            # Orchestration + business rules
│                                # (split further when needed)
├── dto/
│   ├── create-order.dto.ts
│   ├── update-order.dto.ts
│   ├── order-query.dto.ts
│   └── order-response.dto.ts
├── entities/                    # or models/
│   └── order.entity.ts
├── repositories/
│   └── order.repository.ts
├── mappers/                     # Only when mapping is complex
│   └── order.mapper.ts
├── exceptions/                  # Domain-specific errors
│   └── order-not-found.exception.ts
├── events/                      # Domain events (optional)
│   └── order-created.event.ts
├── policies/ or validators/     # Optional – complex business rules
└── __tests__/ or *.spec.ts      # Co-located tests preferred
```

---

## When to Split Classes (Single Responsibility)

| Situation | Action |
|---------|--------|
| Service grows beyond ~200–300 lines | Split into focused services |
| Service has multiple distinct reasons to change | Extract focused services |
| Complex validation / business rules | Create dedicated policy or validator classes |
| Complex or nested mapping | Create a dedicated mapper |
| Multiple related entities in same bounded context | Keep them in the same module |

**Example of good splitting:**

```text
modules/orders/
├── order-creation.service.ts
├── order-fulfillment.service.ts
├── order-pricing.service.ts
├── order-cancellation.service.ts
└── orders.service.ts            # thin facade / orchestration if needed
```

---

## Layer Responsibilities

| Layer | Responsibility | Must NOT contain |
|-------|----------------|------------------|
| **Controller** | HTTP handling, input shape validation, response mapping, status codes | Business logic, database queries |
| **Service** | Business rules, orchestration, domain logic | Knowledge of HTTP, DTOs, status codes, response shape |
| **Repository** | Data access only | Business rules |
| **DTO** | Input / output contracts | Behavior |
| **Entity / Model** | Domain state + simple invariants | Infrastructure concerns |
| **Mapper** | Pure transformation between domain ↔ DTO | Side effects, DB calls |

### Mapping Rules

- **Simple mapping** (few fields, 1:1) → map directly inside the controller.
- **Complex mapping** (nested objects, computed fields, many fields) → create a dedicated mapper and call it from the controller.
- **Never** map inside the service. Services must return domain objects / plain results.

---

## Shared vs Module Code

Put code in `shared/` **only if**:

- It is used by **≥ 3 modules**, **or**
- It is framework-level cross-cutting (auth guards, global exception filters, base repository, logger, etc.).

Everything else stays inside its own module.  
Prefer a little duplication over premature abstraction in medium-sized projects.

---

## Naming Conventions

- Folders & files: follow the language / framework community standard (`kebab-case` or `PascalCase`).
- Classes: `OrderService`, `CreateOrderDto`, `OrderRepository`, `OrderMapper`.
- Prefer explicit names when ambiguity exists (`UserProfileService` > `ProfileService`).

---

## Anti-Patterns to Reject

- Root-level `controllers/`, `services/`, `models/` folders once the project has more than ~5–6 features.
- Fat controllers or fat services that do everything.
- Business logic inside repositories or DTOs.
- Circular dependencies between modules.
- A giant `shared/utils` dumping ground.
- Moving code to `shared/` just because two modules need similar logic.

---

## Decision Guide

| Situation | Recommendation |
|---------|----------------|
| New feature | Create a new folder under `modules/` |
| Class grows beyond single responsibility | Extract focused class in the same module |
| Logic needed by only 1–2 modules | Keep it inside the module (or light duplication) |
| Logic needed by ≥ 3 modules | Move to `shared/` |
| Complex response shaping | Use a mapper (called only from controller) |
| Simple 1:1 field mapping | Map inline in the controller |

---

## Checklist (apply on every new file / change)

- [ ] Does this belong to an existing module or a new focused module?
- [ ] Does the class have **one clear reason to change**?
- [ ] Is the controller thin (transport + mapping only)?
- [ ] Does the service return domain objects / results (never response DTOs)?
- [ ] Does the repository contain only data access?
- [ ] Is anything being moved to `shared/` for a real reason (≥ 3 consumers or true cross-cutting)?

---

## Framework Compatibility

This structure works cleanly with:

- **NestJS** (modules + providers)
- **Express / Fastify** + manual or lightweight DI
- **Laravel** (domain folders or Modules package)
- **Spring Boot** (package-by-feature)
- **Django** (apps)
- **Go** (`internal/` + feature packages)
- **.NET** (feature folders)

Adapt file extensions and DI wiring to the language, but keep the same logical grouping and responsibilities.

---

## How the AI should behave

When the user asks about structure, architecture, where to put a file, or how to organize a feature:

1. Default to the structure above.
2. Prefer feature/module folders over technical layers.
3. Push for single-responsibility classes.
4. Keep controllers thin and services free of HTTP/DTO knowledge.
5. Only suggest moving something to `shared/` when the criteria above are met.
6. When in doubt, ask which module/feature the code belongs to.
