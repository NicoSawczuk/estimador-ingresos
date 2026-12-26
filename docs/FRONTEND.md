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
- Visual classes belong in the shared primitives under `src/components/ui` (including `CurrencyChip` for currency identification). Feature pages and forms compose those primitives and only pass layout/positioning classes (`className` merged with `cn`).
- `cn` (`src/lib/utils/cn.ts`, built with `clsx` + `tailwind-merge`) combines classes and resolves conflicts so a caller's layout class can safely override a primitive default.
- Do not add Bootstrap, Material UI, shadcn/ui, Chakra, or another visual library.
- Do not create component-specific CSS files when Tailwind utilities are sufficient.
- Reserve `globals.css` for imports, global styles, and tokens/base styles that genuinely need to be global.
- Do not introduce inline styles as a replacement for Tailwind classes unless values are dynamic and no reasonable utility-based alternative exists.
- Reuse existing visual patterns in the project through the shared primitives instead of repeating class recipes in each component.

## Design system

The visual identity is **minimal, light, and modern** (fintech-style, not corporate banking): near-white surfaces, thin borders, soft radii, a vivid violet accent, and strong colors reserved for semantic states. All visual values are defined as CSS variables and Tailwind 4 tokens in `src/app/globals.css`. Components consume semantic tokens (for example `bg-surface`, `text-muted-foreground`, `border-border`, `bg-primary`), never raw palette values such as `zinc-600` or `red-600`.

### Color tokens

Tokens use CSS `light-dark()` so the interface follows the operating system preference by default. An explicit theme is applied with `data-theme="light" | "dark"` on `<html>`: the navbar theme button persists the choice in `localStorage` and a blocking script in the root layout applies it before paint.

| Token | Light | Dark | Usage |
|---|---|---|---|
| `background` | `#FBFBFD` | `#0A0B0F` | Page background |
| `surface` | `#FFFFFF` | `#12141A` | Cards, dialogs, inputs |
| `surface-muted` | `#F4F5F8` | `#181B23` | Row hover, neutral badges, tracks |
| `border` | `#E7E9EF` | `#242833` | Cards, separators |
| `border-strong` | `#D3D7E0` | `#333949` | Inputs, secondary buttons |
| `foreground` | `#0C0E14` | `#F3F4F6` | Primary text |
| `muted-foreground` | `#667085` | `#98A2B3` | Secondary text, help text |
| `overlay` | `#0C0E14` | `#000000` | Dialog backdrop |
| `primary` | `#5B4BFF` | `#8B83FF` | Primary actions, focus |
| `primary-hover` | `#4A3AE6` | `#A29BFF` | Primary hover |
| `primary-foreground` | `#FFFFFF` | `#0A0B0F` | Text and icons on `primary` |
| `primary-soft` | `#EFEDFF` | `#1E1B3B` | Soft accent backgrounds |
| `success` | `#12B76A` | `#22C55E` | Positive indicators |
| `success-soft` | `#E8F8F0` | `#0C2A1E` | Success alert background |
| `success-strong` | `#067647` | `#4ADE80` | Success text on light/dark surfaces |
| `warning` | `#F79009` | `#F59E0B` | Warning indicators |
| `warning-soft` | `#FFF4E5` | `#2A1F0A` | Warning alert background |
| `warning-strong` | `#B54708` | `#FBBF24` | Warning text |
| `danger` | `#F04438` | `#F04438` | Error indicators |
| `danger-soft` | `#FEECEB` | `#2C1214` | Error backgrounds, destructive button |
| `danger-strong` | `#B42318` | `#FDA29B` | Error text |
| `unassigned` | `#98A2B3` | `#98A2B3` | "Sin asignar" indicator |
| `unassigned-soft` | `#F2F4F7` | `#1C2029` | "Sin asignar" background |
| `currency-usd` | `#12B76A` | `#22C55E` | USD chip border accent |
| `currency-usd-soft` | `#E8F8F0` | `#0C2A1E` | USD chip background |
| `currency-usd-strong` | `#067647` | `#4ADE80` | USD chip text |
| `currency-ars` | `#2E90FA` | `#60A5FA` | ARS chip border accent |
| `currency-ars-soft` | `#EAF4FF` | `#0F2238` | ARS chip background |
| `currency-ars-strong` | `#175CD3` | `#84CAFF` | ARS chip text |

For every token there is a matching Tailwind color utility (`bg-*`, `text-*`, `border-*`, `ring-*`, `shadow-card`). Currency tokens are used only for currency identification chips so each currency is recognizable at a glance (USD green, ARS blue); they are never used for semantic states.

**Distribution categories** use a categorical palette, never the semantic colors:

| Token | Light | Dark |
|---|---|---|
| `cat-1` | `#6C5CE7` | `#8B83FF` |
| `cat-2` | `#2E90FA` | `#60A5FA` |
| `cat-3` | `#14B8A6` | `#2DD4BF` |
| `cat-4` | `#22C55E` | `#4ADE80` |
| `cat-5` | `#F59E0B` | `#FBBF24` |
| `cat-6` | `#F97316` | `#FB923C` |
| `cat-7` | `#F43F5E` | `#FB7185` |
| `cat-8` | `#D946EF` | `#E879F9` |

The **"Sin asignar"** category is never shown as another categorical color: use the neutral `unassigned`/`unassigned-soft` tokens and a dashed border when it is displayed as a chip.

### Typography

- **Geist** for the whole interface.
- **Geist Mono** with `tabular-nums` for amounts, currency codes, and any numeric column that should align vertically.
- Scale in use: page title `text-3xl font-semibold tracking-tight`, section title `text-lg font-semibold tracking-tight`, dialog title `text-xl font-semibold tracking-tight`, body `text-base`, secondary text `text-sm text-muted-foreground`, labels `text-sm font-medium`, micro labels and helper text `text-xs`.
- Currency examples: `ARS 1.250.000,00` (ARS) and `USD 1.250,00` (USD).

### Shape, elevation, and interaction

- Cards and dialogs: `rounded-2xl border border-border bg-surface shadow-card`.
- Buttons, inputs, selects, and list rows: `rounded-xl`.
- Badges and pills: `rounded-full`.
- No heavy shadows, gradients, or decorative borders.
- Focus is always visible: `focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/15`.
- Transitions are limited to color changes (`transition-colors`).

### Component patterns

- **Shared primitives (`src/components/ui`):** the only place that defines the visual classes for common UI. Features import them and pass content plus layout-only `className`.
  - `Button` (`variant`: `primary` | `secondary` | `ghost` | `destructive`; `icon` renders on the left; default `type="button"`).
  - `IconButton` (icon-only square button, used by the navbar theme and menu buttons).
  - `Field`, `Input`, and `Select` (label, error message with `role="alert"`, `aria-invalid`, and `text-base` enforced).
  - `Dialog`, `DialogTitle`, `DialogActions` (centered native `<dialog>`, title, bottom-right action row).
  - `Alert` (`tone`: `success` | `warning` | `danger`, indicator dot and `role="alert"`).
  - `Card`, `ListCard`, `ListRow`, `EmptyState`, `PageHeader`, `PageContainer`.
  - `CurrencyChip` (`currency`: `USD` | `ARS`) with the exported `currencyChipClass` mapping.
- **Button icons:** inline SVG icons live in `src/components/shared/icons.tsx` (no icon library). Always pass them through the `icon` prop of `Button` so they render on the left of the label; use the icon that matches the action (`+` to create, pencil to edit, trash to delete). Icons use `size-4 shrink-0` viewBox sizing with `currentColor` stroke and `aria-hidden="true"`.
- **Button class recipes:** primary `bg-primary text-primary-foreground hover:bg-primary-hover`; secondary `border border-border-strong bg-surface text-foreground hover:bg-surface-muted`; ghost `text-muted-foreground hover:bg-surface-muted hover:text-foreground`; destructive `bg-danger-soft text-danger-strong hover:bg-danger/15`. All share `rounded-xl px-4 py-2 text-sm font-medium`, focus ring, and disabled `opacity-50`.
- **Inputs, selects, and textareas:** `Input`/`Select` use `w-full rounded-xl border px-3.5 py-2.5 text-base text-foreground focus:outline-none focus:ring-4`; valid state `border-border-strong bg-surface focus:border-primary focus:ring-primary/15`; invalid state (`invalid` prop) `border-danger-strong bg-danger-soft/40 focus:border-danger-strong focus:ring-danger/15`. Wrap them in `Field` to get the label and error message.
- **List card:** use `ListCard` for the `<ul>` container (`rounded-2xl border border-border bg-surface p-2 shadow-card`) and `ListRow` for each `<li>` (`rounded-xl p-4 transition-colors hover:bg-surface-muted`, with `divided` adding `border-t border-border`).
- **Currency chip:** use `CurrencyChip` from `src/components/ui/CurrencyChip.tsx` (compact colored tag, no indicator dot) with the exported `currencyChipClass` mapping (`USD`: `border-currency-usd/25 bg-currency-usd-soft text-currency-usd-strong`, `ARS`: `border-currency-ars/25 bg-currency-ars-soft text-currency-ars-strong`). Keep it visually inline with the adjacent title, not as a large notification-style badge. If a new currency is added, add its tokens and extend `CurrencyChipValue`/`currencyChipClass` before rendering it.
- **Category chip:** `rounded-full border border-border bg-surface px-2.5 py-1 text-xs font-medium text-foreground` with a `size-2 rounded-full` dot in the category color.
- **Alerts:** use `Alert` with the matching tone (`success`, `warning`, `danger`), which applies the soft background, strong text, `role="alert"`, and the `size-2` indicator dot.
- **Empty state:** use `EmptyState` (centered card with `border border-dashed border-border-strong bg-surface`, explanatory text in `text-muted-foreground`).
- **Dialog / modal:** native `<dialog>` opened with `showModal()`, wrapped by `Dialog` (`m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-2xl border border-border bg-surface p-6 shadow-card backdrop:bg-overlay/50`). Use `DialogTitle` with `aria-labelledby` on the dialog and `DialogActions` for cancel/submit buttons at the bottom right.
- **Distribution bar:** `flex h-3 overflow-hidden rounded-full bg-surface-muted` with segments using `bg-cat-N` (or `bg-unassigned`), and a legend with matching dots and mono tabular amounts.
- **Category dot/colors:** `CategoryDot` (`src/components/ui/CategoryDot.tsx`) renders the colored dot from the categorical palette (`cat-1`…`cat-8`) or the neutral `unassigned` dot. Categories store a palette token, never raw hex.
- **Income distribution panel:** each income row expands in place with a ghost "Distribuir" button (`aria-expanded`, `aria-controls`). The panel shows a summary `dl` (Total, Asignado, Sin asignar with an `unassigned` dot, including amounts and percentages), saved distributions in a list labeled "Distribuciones" (category dot + name + percentage + mono amount, icon-only pencil to edit inline, trash to remove with confirmation), unsaved draft rows (category select + Modo Monto/Porcentaje + value + Guardar/Cancelar) added with "+", and "+" disabled when "Sin asignar" reaches zero. Saved rows always show a percentage (derived from the total for amount-based items); the edit form keeps the mode fixed and offers only Monto or Porcentaje accordingly. Category selects exclude categories already used by active distributions (the edited item keeps its own category).
- **Page header:** use `PageHeader` (title `text-3xl font-semibold tracking-tight` on the left, `action` on the right, stacked on mobile).
- **Page container:** use `PageContainer` as the page `<main>` so every route shares `mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-6 py-8 sm:px-8` and stays aligned with the navbar brand.

### Navigation bar

- Rendered once in `src/app/layout.tsx` from `src/components/layout/Navbar.tsx`, so it is present on every route.
- Layout: sticky at the top (`sticky top-0 z-40`), elevated `surface` background with blur (`bg-surface/90 backdrop-blur-md`), a stronger bottom border (`border-b border-border-strong`) and subtle shadow (`shadow-sm`) so the bar clearly separates from the page background below, height `h-16`, and an inner container `mx-auto w-full max-w-5xl px-6 sm:px-8`. Page content containers must use the same `mx-auto w-full max-w-5xl px-6 sm:px-8` classes so the content's left edge aligns with the brand mark and wordmark on desktop.
- Brand on the left: violet rounded square mark (`size-8 rounded-xl bg-primary text-primary-foreground`) with a simple inline SVG upward-trend icon (no icon library), followed by the wordmark "Ingresos" (`text-base font-semibold tracking-tight`); it links to `/`.
- Navigation items are defined only in `src/config/navigation.ts`. Add an item only once its route exists; never link to unbuilt pages.
- Desktop links (`md` and up): pills `rounded-full px-3.5 py-2 text-sm font-medium`. Active state: `bg-primary-soft text-primary` plus `aria-current="page"`. Inactive state: `text-muted-foreground hover:bg-surface-muted hover:text-foreground`. Focus ring: `focus-visible:ring-4 focus-visible:ring-primary/15`.
- Active matching: `/` matches only `/`; any other item matches its exact path or a child path (`/ingresos/...`).
- Mobile (below `md`): hamburger button on the right (`size-10 rounded-xl border border-border bg-surface`, `aria-label` "Abrir menú" / "Cerrar menú", `aria-expanded`, and `aria-controls` pointing to the panel). The panel opens below the bar (`border-t border-border-strong md:hidden`) with the same links in a vertical stack (`rounded-xl px-3.5 py-3` for comfortable touch targets) and the same active/inactive styles. It closes on link click, `Escape`, and pointer down outside the header, and is never visible on desktop.
- Theme button: icon-only button on the right (`size-10 rounded-xl border border-border bg-surface text-foreground hover:bg-surface-muted`), next to the desktop links and next to the mobile hamburger. It shows a sun icon in light mode and a moon icon in dark mode; `aria-label` and `title` describe the action ("Cambiar a tema oscuro" / "Cambiar a tema claro"). It uses the shared theme store in `src/lib/theme.ts`: it toggles `data-theme` on `<html>`, stores the preference in `localStorage` under `theme`, syncs across tabs (storage event plus same-tab event), and follows the system preference when no preference is stored. The root layout runs a small blocking script in `<head>` that applies the stored theme before paint, with `suppressHydrationWarning` on `<html>`.
- No login, avatar, or user menu (single-user app).

### Always-required UI rules

- **iOS autozoom disabled:** every `input`, `select`, and `textarea` must render text at **at least 16px** (`text-base`) so iOS Safari does not zoom the page when a control is focused. Never apply `text-sm`, `text-xs`, or a smaller font size to form controls. Do not rely on disabling browser zoom via the viewport; the fix is the 16px minimum control font size.
- **Modals open centered:** dialogs must open centered both horizontally and vertically in the viewport. Use the native `<dialog>` element with `showModal()` and keep its centered positioning instead of building a custom fixed overlay anchored to a side or top. Keep a single clear title, a contained max width with breathing room on mobile (`w-[calc(100%-2rem)] max-w-md`), a height limit with internal scroll (`max-h-[calc(100dvh-2rem)] overflow-y-auto`), and cancel/submit actions at the bottom right.

## Components

- Use semantic HTML: `main`, `section`, `nav`, `form`, `label`, `button`, `input`, `select`, `table`, etc.
- Build controls and lists manually with React and Tailwind.
- Prioritize accessibility: associated labels, keyboard navigation, visible focus, and explicit button types.
- Keep the design system small: follow the documented tokens and patterns instead of adding a component library or unnecessary abstractions.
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
