# Backend and Server Logic

## Principles

The backend lives inside Next.js. There is no separate API server.

- Internal reads: server functions called from Server Components.
- Internal writes: Server Actions.
- Route Handlers: only when there is a real HTTP requirement, such as an endpoint needed by another consumer.
- MongoDB is accessed exclusively from server-side modules.

## Queries

- Place feature queries in `src/features/<feature>/queries.ts`.
- Use explicit function names and typed parameters.
- Exclude soft-deleted records from normal queries.
- Return data appropriate for the consumer; convert it to serializable DTOs when passing it to Client Components.
- Avoid duplicate queries and N+1 patterns when a clear, reasonable query or aggregation can solve the problem.
- Do not put complex business rules inside a page.

## Server Actions

- Place feature mutations in `src/features/<feature>/actions.ts`.
- Follow the Server Actions syntax and constraints of the locally installed Next.js version.
- Validate every argument on the server with Zod.
- Do not trust client-side validation or hidden form fields.
- Verify that related entities exist and are active.
- Apply business rules before writing.
- Return typed, UI-safe results.
- Do not return full MongoDB documents if they contain unnecessary internal fields.
- Revalidate affected routes or tags after a mutation, using APIs supported by the installed version.
- Do not use Server Actions as the automatic replacement for every server function.

## Validation and errors

- Keep Zod schemas alongside their feature.
- Separate format validation from business rules.
- Handle expected errors with results the UI can display.
- Log unexpected errors on the server without exposing sensitive details to the client.
- Do not swallow errors with empty `catch` blocks.
- Avoid error messages that reveal URIs, internal collection names, queries, or stack traces.

## Business rules

Always respect the decisions in `AGENTS.md`, especially:

- Currency is selected on the income type and is immutable afterward.
- No USD/ARS conversion.
- Incomes are manually entered individual events, with no automatic recurrence.
- Distribution can be by amount or percentage, with each active distribution using a distinct category.
- Remaining balance belongs to "Unassigned".
- Soft-deleting an income type also soft-deletes its incomes.
- Soft-deleting an income also soft-deletes its associated distributions.
- An income can only be edited while it has no distributions.

Do not duplicate these rules in every component. Server-side implementation must be the single source of truth.

## Security

Even without login:
- Treat every Server Action as an input callable by an untrusted client.
- Validate and normalize data.
- Do not allow clients to freely determine MongoDB filters or operators.
- Do not expose secrets or internal errors.
- Warn if public VPS exposure leaves the application without access protection.
