# Frontend

## Stack

- React 19.3.
- Next.js 16 App Router.
- TypeScript.
- Tailwind CSS 4.
- Turbopack, following the scaffold's existing configuration.
- No UI component library.

The packages and configuration actually installed in the repository are the source of truth. Do not upgrade or replace them on your own.

## Styling

- Tailwind CSS 4 is the only styling system.
- Write Tailwind classes directly in components.
- Do not add Bootstrap, Material UI, shadcn/ui, Chakra, or another visual library.
- Do not create component-specific CSS files when Tailwind utilities are sufficient.
- Reserve `globals.css` for imports, global styles, and tokens/base styles that genuinely need to be global.
- Do not introduce inline styles as a replacement for Tailwind classes unless values are dynamic and no reasonable utility-based alternative exists.
- Reuse existing visual patterns in the project.

## Components

- Use semantic HTML: `main`, `section`, `nav`, `form`, `label`, `button`, `input`, `select`, `table`, etc.
- Build controls and lists manually with React and Tailwind.
- Prioritize accessibility: associated labels, keyboard navigation, visible focus, and explicit button types.
- Do not create a full design system for a small application.
- Extract a shared component when it is reused or has an independent responsibility.

## Server and Client Components

- Server Components by default.
- Use `'use client'` only for interactions that require it.
- Do not turn an entire page into a Client Component just because one isolated control is interactive.
- Keep interactive forms and client controls small.
- Never access MongoDB, private environment variables, or server-only modules from a Client Component.
- Pass only serializable data to Client Components.

## Forms

- Use native HTML elements.
- Use Zod to validate inputs.
- Validate on the client when it provides immediate feedback, and always validate again on the server.
- Display errors next to the relevant field with understandable messages.
- Disable actions while submitting when needed to prevent duplicate submissions.
- Preserve entered values when validation fails.
- Do not add React Hook Form or another form library without a concrete need and user approval.

## Lists

- Build custom tables or lists with semantic HTML and Tailwind.
- Handle loading, empty, and error states.
- Keep date and currency formatting consistent.
- Do not add table libraries until interaction requirements justify them.

## UI states

Where relevant, handle:
- Loading.
- Empty results.
- Recoverable errors.
- Destructive-action confirmation.
- Mutation success.
- Invalid form state.

Do not add UI states that do not make sense for the flow.

## Dependencies

Do not install UI, form, table, state, or data-fetching libraries by habit. Before proposing one, identify the concrete limitation of the native approach and explain the benefit.
