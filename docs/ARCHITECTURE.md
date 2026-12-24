# Architecture

## Goal

Keep the application small, single-user, and easy to change. The architecture should help a developer or AI agent locate feature code without introducing ceremonial layers.

## Architectural style

- Next.js App Router.
- Feature-based organization.
- Separation of routing, UI, server logic, and persistence.
- Modular monolith: one deployable application.
- No separate backend service or microservices.

## Target structure

The actual scaffold structure takes precedence. This is the target organization; do not move existing files merely to match it unless there is a functional reason.

```text
src/
├── app/
│   ├── layout.tsx
│   ├── page.tsx
│   ├── globals.css
│   └── ...
├── features/
│   ├── income-types/
│   │   ├── components/
│   │   ├── actions.ts
│   │   ├── queries.ts
│   │   ├── schemas.ts
│   │   └── types.ts
│   ├── incomes/
│   │   ├── components/
│   │   ├── actions.ts
│   │   ├── queries.ts
│   │   ├── schemas.ts
│   │   └── types.ts
│   ├── categories/
│   │   ├── components/
│   │   ├── actions.ts
│   │   ├── queries.ts
│   │   ├── schemas.ts
│   │   └── types.ts
│   ├── distributions/
│   │   ├── components/
│   │   ├── actions.ts
│   │   ├── queries.ts
│   │   ├── schemas.ts
│   │   └── types.ts
│   └── reports/
│       ├── components/
│       ├── queries.ts
│       └── types.ts
├── components/
│   ├── layout/
│   ├── shared/
│   └── ui/
├── lib/
│   ├── mongodb/
│   │   └── connection.ts
│   └── utils/
│       └── cn.ts
└── config/
```

Do not create every folder in advance if it has no content. Let the structure evolve with the features.

## Responsibilities

### `src/app`

- Defines routes, layouts, loading, error, and not-found UI where appropriate.
- Composes pages using feature components.
- Does not contain MongoDB queries, business rules, or domain validation.
- Keeps Next.js convention files in the locations required by the installed version.

### `src/features/<feature>`

Contains everything specific to a feature. A feature may include:

- `components/`: components used only by that feature.
- `actions.ts`: UI-facing mutations implemented as Server Actions.
- `queries.ts`: server-side read functions.
- `schemas.ts`: Zod input schemas.
- `types.ts`: feature-specific types and contracts.

Not every file is mandatory. Create only what is needed.

If business logic grows, introduce `services/` for use cases or `repositories/` for complex persistence access. Do not add these layers preemptively.

### `src/components`

- `ui/`: shared design-system primitives (`Button`, `IconButton`, `Input`, `Select`, `Field`, `Dialog`, `Alert`, `Card`, `ListCard`, `ListRow`, `EmptyState`, `PageHeader`, `PageContainer`, `CurrencyChip`). They own the visual Tailwind recipes and accessibility wiring; features compose them instead of repeating classes.
- `shared/`: non-primitive reusable pieces (for example `icons.tsx`).
- `layout/`: shared structural UI elements (navbar, theme button).
- Do not place components here if they are used by only one feature; feature markup and domain-specific components stay in the feature.

There is no external UI component library. Components are built with semantic HTML and Tailwind. Only the primitives in `ui/` define visual class variants; features add layout classes through `cn` (`src/lib/utils/cn.ts`).

### `src/lib`

Cross-cutting infrastructure: MongoDB connection, genuinely shared utilities, and technical adapters. Do not put feature-specific business rules here.

### `src/config`

Static, centralized application configuration. Do not use it as a generic dumping ground for unrelated constants.

## Data flow

### Reads

```text
App Router (Server Component)
        |
        v
feature/queries.ts
        |
        v
MongoDB Driver
        |
        v
MongoDB
```

Queries run on the server. An internal HTTP API is not required for a Server Component to read its own database.

### Writes

```text
Component / form
        |
        v
Server Action
        |
        v
Server-side Zod validation
        |
        v
Business rules
        |
        v
MongoDB Driver
        |
        v
Revalidate affected UI
```

Server Actions are an input boundary: validate and verify everything received. They are not, by themselves, an authorization guarantee.

## Dependency rules

- `app` may import components and public functions from `features`.
- A feature may import shared infrastructure from `lib` and shared components from `components`.
- `lib` must not import features.
- Client Components must not import modules that access MongoDB or server secrets.
- Avoid circular dependencies between features.
- If one feature needs data from another, coordinate on the server and avoid coupling their internals.

## When to introduce an abstraction

Extract a function, component, or module when there is a concrete reason:

- It is reused in more than one place.
- It has a distinct, understandable responsibility.
- It removes real duplication.
- It makes a non-trivial business rule easier to test.
- It isolates an integration or infrastructure detail.

Do not extract code merely to make a file shorter.
