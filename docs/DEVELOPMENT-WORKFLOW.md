# AI Agent Development Workflow

## 1. Before implementation

1. Read `AGENTS.md`.
2. Consult `docs/README.md` and the relevant documents.
3. Read the complete story, requirement, or user request.
4. Inspect existing files and patterns related to the task.
5. Consult the locally installed Next.js documentation before using or changing framework APIs.
6. Identify affected business rules, persisted data, and routes.

## 2. Plan proportionally

For a small change, briefly list the files to be modified and the expected behavior.

For a change spanning multiple features, persistence, or business decisions, present a plan before editing.

Do not create lengthy plans for trivial changes.

## 3. Implement

- Make the smallest change that satisfies the requirement.
- Follow the architecture and conventions.
- Reuse existing components and functions when appropriate.
- Do not perform unrelated refactors.
- Do not add dependencies without justification and user approval.
- After changing dependencies in the Docker dev workflow, sync the container's isolated `node_modules` volume (it is not shared with the host): run `docker compose exec next npm install`, or recreate it with `docker compose up -d --build --force-recreate --renew-anon-volumes next`.
- Do not change existing data, business rules, or contracts based on assumptions.
- If an important business decision is missing, ask before proceeding.

## 4. Verify

After implementation, run the existing relevant scripts, for example:

- Lint.
- Typecheck.
- Relevant tests.
- Production build.

Inspect `package.json` first to identify the actual script names. Do not invent commands.

If Docker is the project's official workflow, run checks inside that environment.

Do not claim a check passed unless it was executed. Clearly report anything that could not be verified.

## 5. Review the diff

Before finishing:

- Review every modified file.
- Ensure no secrets or real environment files were added.
- Ensure dependencies or configuration were not changed without approval.
- Ensure no MongoDB access was introduced into client-side code.
- Ensure business rules remain intact.
- Ensure no temporary files or unrelated changes remain.

## 6. Delivery

The final response must summarize:
- What was implemented.
- Which files changed.
- Which checks ran and their results.
- What remains incomplete or could not be verified.

Do not report a task as complete if any part of the requirement is still missing.
