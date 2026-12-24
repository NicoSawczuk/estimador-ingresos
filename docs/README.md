# Agent Documentation Index

This directory contains the architecture and development references for **Income Estimator**.

## How agents must use these documents

Do not assume the agent or editor automatically discovers or reads every Markdown file in this directory. The root `AGENTS.md` is the entry point and explicitly instructs the agent to read this index and the relevant documents before changing code.

Read documents according to the task:

| Task | Required references |
|---|---|
| Any task | `AGENTS.md` and this index |
| Folder organization, module boundaries, or structural decisions | `ARCHITECTURE.md` |
| Naming, TypeScript, imports, errors, and general code style | `CONVENTIONS.md` |
| Collections, documents, indexes, queries, or MongoDB connection | `DATABASE.md` |
| Pages, components, forms, Tailwind, or interaction | `FRONTEND.md` |
| Server Actions, reads, validation, or server-side logic | `BACKEND.md` |
| Planning, implementation, testing, and delivery | `DEVELOPMENT-WORKFLOW.md` |

If a task spans multiple areas, read every applicable document. There is no need to reread unrelated documents for every task.

## Precedence

1. Explicit user instructions for the current task.
2. Business rules and constraints in `AGENTS.md`.
3. Conventions in these documents.
4. Existing code patterns, provided they do not conflict with the above.
5. Generic patterns or preferences learned by the model.

If documents conflict, do not choose arbitrarily. Report the conflict and suggest a resolution.

## Maintenance

When an architectural decision or convention is approved:

1. Update the document that owns that decision.
2. Update this index if the documentation structure changes.
3. Keep `AGENTS.md` concise where possible; it should contain global rules, essential context, and the document-loading workflow.
4. Do not copy the same rules into multiple documents.

## Next.js version-specific documentation

The installed framework version is the source of truth for Next.js APIs and conventions. Before coding, follow the instruction in the root `AGENTS.md` and consult the local documentation shipped in `node_modules/next/dist/docs/`. This repository documentation defines project architecture; it does not replace the documentation for the installed framework version.
