<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# OpenCode Project Instructions

## 1. Mandatory context-loading workflow

Before implementing any change:

1. Read this entire `AGENTS.md`.
2. Read `docs/README.md` to identify the references relevant to the task.
3. Read the relevant documents listed there. At minimum:
   - Structure, boundaries, or architectural decisions: `docs/ARCHITECTURE.md`.
   - Code conventions: `docs/CONVENTIONS.md`.
   - MongoDB, data models, or persistence: `docs/DATABASE.md`.
   - UI, components, forms, or styling: `docs/FRONTEND.md`.
   - Server Actions, queries, or server-side logic: `docs/BACKEND.md`.
   - Planning, implementation, or verification: `docs/DEVELOPMENT-WORKFLOW.md`.
4. Inspect the existing code related to the task before proposing or making changes.
5. For Next.js, always consult the local documentation for the installed version as described above. Do not assume APIs remembered from previous versions are still valid.

Do not assume OpenCode automatically reads every Markdown file under `docs/`. This workflow explicitly requires reading the relevant references. If the task affects multiple areas, read all applicable documents.

## 2. Project context

**Income Estimator** is a small, single-user personal application to:

- Manage income types.
- Manually record individual income events.
- Distribute each income across categories.
- Review how money was allocated and inspect reporting periods.

There is no login, role system, multi-tenancy, or external service integration. Do not add these capabilities unless explicitly requested.

## 3. Confirmed technology stack

- Next.js 16 — App Router.
- React 19.3.
- TypeScript.
- Tailwind CSS 4 as the only styling system.
- Turbopack, following the scaffold's existing configuration.
- MongoDB 8.
- Official MongoDB Node.js driver (`mongodb`); do not use Mongoose.
- npm and Node.js 22 LTS.
- Docker and Docker Compose.
- Production deployment on a Contabo VPS.
- Do not install Node.js or MongoDB directly on the development machine if the project's Docker workflow already runs them in containers.

Do not add a component library. Build the UI with semantic HTML and Tailwind classes. Forms use native HTML elements and Zod validation.

Do not add dependencies based on personal preference. Before adding one, explain the concrete need it solves and check whether the existing stack already covers it.

## 4. Established business rules

- Currency (`USD` or `ARS`) is selected when an income type is created. Incomes associated with that type inherit its currency.
- No currency conversion is performed.
- Incomes are individual, manually entered events; there is no automatic recurring generation.
- Each income records an amount, reference date, and a monthly, weekly, daily, or variable frequency.
- An income can be distributed across categories by amount or percentage. Each active distribution must use a distinct category, and saved rows always show the equivalent percentage.
- Any unallocated balance must remain represented by the **"Unassigned"** category ("Sin asignar" in the UI). It is a computed residual (income amount minus active distributions), never stored as a category document or distribution.
- Reporting periods are calendar month and calendar week.
- Income types can only be edited in their title and description. Currency cannot be changed after creation.
- Income types, incomes, and distribution categories are separate concepts. Distribution categories are global and independent of individual incomes.
- Soft-deleting an income type also soft-deletes its associated incomes.
- The application must not physically delete business documents from MongoDB. Records are retained so they can be restored directly from the database.
- An income can be edited (amount, date, and frequency) while it has no distributions.
- Once an income has distributions, it cannot be edited; it can only be soft-deleted.
- Soft-deleting an income also soft-deletes its associated distributions; distributions are never physically deleted.

If a request appears to conflict with these rules, do not silently change them. Explain the conflict and ask for confirmation.

## 5. Architecture principles

- Keep the architecture feature-based, small, and explicit.
- `src/app` is responsible for routing, layouts, and page composition.
- Feature-specific logic belongs in `src/features/<feature>`.
- Shared UI components belong in `src/components`.
- Shared infrastructure belongs in `src/lib`.
- Server Components are the default.
- Use Client Components only when browser-side interaction or state is required.
- Keep the client boundary as narrow as possible.
- Server-side reads may be called directly from Server Components through server query functions.
- Mutations initiated by the UI use Server Actions.
- Do not create Route Handlers for internal operations that do not need an HTTP API.
- Never import the MongoDB driver, database connection, or server-only modules into Client Components.
- Validate all data received by the server, even if it was already validated in the browser.
- Keep layers proportional: do not create services, repositories, hooks, or wrappers without a real responsibility.

## 6. Security and data handling

- No login does not mean inputs or operations can be trusted.
- Never expose secrets, the MongoDB URI, or private environment variables to the client.
- Use server-side environment variables; never prefix secrets with `NEXT_PUBLIC_`.
- Do not trust identifiers, amounts, dates, or values sent by the client.
- Verify on the server that related documents exist and are active when required.
- Do not use `eval`, build MongoDB queries directly from arbitrary client objects, or use unsafe interpolation.
- Do not implement physical deletion in the application.
- Do not log secrets or complete financial records.
- Do not add authentication on your own. If the application is exposed to the public Internet, warn that data and operations remain accessible unless perimeter protection is configured.

## 7. Quality and working practices

- Before editing, identify the files and flows affected.
- Reuse existing patterns when they are correct and consistent with these documents.
- Avoid refactors unrelated to the request.
- Do not change dependencies, build configuration, or versions without authorization.
- Do not invent Next.js APIs: consult the installed local documentation.
- Keep TypeScript strict; avoid `any`. If it is unavoidable, limit its scope and explain why.
- Handle loading, empty, and error states where appropriate.
- After implementation, run the available checks: lint, typecheck, and build (or the equivalent scripts defined in `package.json`).
- If a check cannot be run, state that clearly; never claim it passed.
- Update documentation when an architectural decision or convention changes.
- Do not create documentation for trivial decisions or duplicate existing rules.

## 8. Scope control

Implement exactly what was requested. If you identify an optional improvement, mention it separately instead of including it without permission.

When missing information affects a business decision, ask before making assumptions. For minor technical details, choose the simplest solution that respects the stack and conventions.

## 9. Documentation references

The documentation index is `docs/README.md`. Consult the relevant documents before working and follow their precedence: the project-specific business rules in this file take precedence over generic technical decisions.
