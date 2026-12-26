# Database

## Technology

- MongoDB 8.
- Official MongoDB Node.js driver (`mongodb`).
- Do not use Mongoose or add an ODM.
- The database runs in the Docker environment defined by the project.

## Connection

- Centralize the connection in `src/lib/mongodb/connection.ts` (or preserve the equivalent location if it already exists).
- Reuse the MongoDB client through a singleton/global cache pattern compatible with Next.js and Hot Module Replacement.
- Do not create a new client for every query.
- Read the URI and database name from private environment variables.
- Validate required environment variables when initializing the connection.
- Never expose credentials or the URI to the browser.
- Do not create database connections during Client Component rendering.

## Driver and types

- Use `MongoClient`, `Db`, `Collection`, `ObjectId`, and types from the official package.
- Define explicit document types for each collection.
- Keep these shapes distinct when needed:
  - MongoDB persisted document.
  - Validated operation input.
  - Serializable DTO sent to the UI.
- Convert `_id` to a serializable representation when crossing the Server/Client boundary.
- Validate received IDs before constructing an `ObjectId`.
- Never accept arbitrary filters, pipelines, collection names, or MongoDB operators from the client.

## Collections and domain

Collections must reflect separate domain concepts:

- Income types.
- Incomes, with their distributions embedded (see below).
- Categories.
- Distributions are **embedded** in each income document as the `distributions` array of subdocuments (`_id`, `categoryId`, `mode`, `amount` or `percentage`, `deletedAt`, `createdAt`); there is no separate `distributions` collection. This keeps every distribution mutation and the cascaded income soft-delete atomic within a single document, since MongoDB runs standalone without multi-document transactions.
- `mode` is `"amount"` or `"percentage"` (documents without `mode` are treated as amount). Amount items store `amount`; percentage items store `percentage` (up to two decimals) and no `amount`. Percentage amounts are derived from the income total at read time, truncated to cents so assigned never exceeds the total.
- An income can have at most one active distribution per category; soft-deleted distributions do not block reusing the category.

Distribution categories are global and independent of individual incomes. "Sin asignar" is a computed residual (income amount minus active distributions), never stored as a category or distribution.

Do not invent field names, final collection names, indexes, or relationships without first inspecting the existing schema and project decisions. If a data-modeling decision has not been made, propose it before implementing it.

## Soft deletion

- The application must not use `deleteOne` or `deleteMany` to delete business data.
- Use the soft-delete mechanism defined by the existing schema.
- When an income type is soft-deleted, also soft-delete its associated incomes.
- When an income is soft-deleted, also soft-delete its associated distributions. For embedded distributions, set their `deletedAt` in the same single-document update as the income; never pull them from the array or physically delete them.
- Soft-deleting one embedded distribution only sets its `deletedAt`; it remains in the array.
- Normal queries must exclude soft-deleted records (and soft-deleted embedded distributions).
- Administrative restore queries, if requested, must be explicit and separate from normal flows.
- Do not assume restoration is safe without reviewing relationships and domain rules.

## Persistence-related business rules

- Currency belongs to the income type and is inherited by the income.
- An income type's currency cannot be changed after creation.
- An income with distributions cannot be edited.
- The remaining unallocated balance must be represented by "Unassigned".
- Operations that modify multiple documents or collections must be reviewed for consistency and atomicity. Do not assume MongoDB transactions are available without checking the server/replica-set configuration.
- If atomicity cannot be guaranteed, explain the risk and propose a safe strategy before implementation.

## Indexes

- Add indexes only for identified real queries.
- Document new indexes and their purpose.
- Consider frequent filters by soft-delete state, income type, date, and relationships.
- Do not add speculative indexes.
- Avoid duplicate or equivalent indexes.

## Dates and money

- Define and follow one date-storage convention. Do not mix strings and `Date` values without an explicit decision.
- Reporting periods are calendar months and calendar weeks; review timezone and period boundaries before implementing queries.
- Do not use floating-point arithmetic for money without accounting for precision errors.
- Define and document a consistent monetary representation before introducing calculations or aggregations.
- Do not convert currencies: USD and ARS remain separate.
