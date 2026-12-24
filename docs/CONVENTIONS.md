# Code Conventions

## Principles

- Prefer clarity and consistency over sophistication.
- Use strict TypeScript.
- Avoid duplication without abstracting prematurely.
- Keep functions focused when that improves readability.
- Do not add dependencies without a concrete need and user approval.

## Naming

- React components: `PascalCase.tsx`.
- Functions, variables, and hooks: `camelCase`.
- Hooks: `use` prefix.
- Constants: `UPPER_SNAKE_CASE` only for truly global, immutable constants; use `camelCase` otherwise.
- Descriptive module folders and files: `kebab-case`.
- Types and interfaces: `PascalCase`.
- Zod schemas: `Schema` suffix, e.g. `createIncomeSchema`.
- Server Actions: names that express the operation, e.g. `createIncome`, `updateIncome`, `deleteIncome`.
- Queries: explicit names, e.g. `getIncomeById`, `listActiveIncomes`.

Do not add redundant prefixes or suffixes such as `I` for interfaces.

## TypeScript

- Keep `strict` enabled.
- Avoid `any`. Prefer `unknown` and narrow the type.
- Do not use type assertions (`as`) to silence errors without validating the reason.
- Avoid duplicate types when they can be inferred from Zod using `z.infer`.
- Distinguish MongoDB persistence types from UI-facing types when their shapes differ.
- Do not pass `ObjectId`, `Date`, or other non-serializable values directly to Client Components. Convert them to serializable DTOs at the server/client boundary.
- Do not use `@ts-ignore` except in an exceptional, documented case.

## Imports and modules

- Respect aliases already defined in `tsconfig.json`.
- Prefer explicit imports.
- Do not create `index.ts` files solely to re-export an entire directory.
- Keep server-only imports out of the Client Component module graph.
- Use `import "server-only"` in modules that must remain server-only when appropriate and compatible with the installed scaffold.

## React components

- A component should have one clear responsibility.
- Server Component by default.
- Add `'use client'` only when state, effects, event handlers, or browser APIs require it.
- Keep the client boundary as low in the tree as possible.
- Avoid giant components that mix data loading, business rules, and presentation.
- Do not create generic components with many optional props to solve a single use case.
- Reuse the primitives from `src/components/ui` for common controls and patterns; do not re-declare button, input, field, dialog, alert, card, or page-header class recipes in feature components. Add a new variant to the primitive when it is genuinely needed instead of overriding visual classes with `className`.
- Use `cn` from `src/lib/utils/cn.ts` when conditionally composing classes or merging layout overrides; do not concatenate class strings manually.

## Functions and business logic

- Prefer explicit functions with names that describe their result.
- Avoid hidden side effects.
- Do not duplicate business rules across forms, Server Actions, and queries.
- UI validation improves user experience, but rules must also be checked on the server.
- Do not catch errors just to ignore them.
- Do not return internal error messages, stack traces, or MongoDB details to the UI.

## Comments

- Comment on why a non-obvious decision exists, not on what each line does.
- Keep comments and documentation current.
- Remove obsolete comments when behavior changes.

## Formatting

- Follow the formatter, linter, and configuration already present in the repository.
- Do not change ESLint, Prettier, or TypeScript rules without a concrete reason.
- Keep new files consistent with the existing code style.
