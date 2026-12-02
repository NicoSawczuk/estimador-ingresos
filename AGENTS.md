<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Proyecto: Estimador de Ingresos

Uso personal: cargar tipos de ingreso e ingresos puntuales, distribuirlos entre categorías y trackear a qué categoría se asignó cada cosa.

### Stack

- **Next.js 16** — App Router, TypeScript, Tailwind CSS 4, Turbopack (default en dev/build)
- **MongoDB 8** en contenedor + Mongo Express (UI en :8081)
- **Docker** multi-stage: `docker compose up` = dev con hot reload; `docker compose -f docker-compose.yml up --build -d` = prod (standalone)
- **npm + Node 22 LTS**, todo dentro de contenedores — no instalar Node ni Mongo en la máquina

### Decisiones de negocio ya tomadas

- **Moneda (USD/ARS)** se define al crear el **tipo de ingreso**; los ingresos cargados a ese tipo heredan esa moneda. Sin conversión entre monedas.
- Los ingresos son **eventos individuales cargados a mano** (sin recurrencia automática): monto, fecha (referencia) y frecuencia mensual/semanal.
- **Reparto** de un ingreso entre categorías por monto o porcentaje; el saldo no asignado queda en la categoría **"Sin asignar"**.
- **Períodos de reporte:** mes calendario y semana calendario.
- **Tipos de ingreso:** se edita solo título y descripción (nunca la moneda) y se pueden borrar, igual que los ingresos. Las categorías de distribución son generales, independientes del ingreso.
