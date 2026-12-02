# syntax=docker/dockerfile:1

# ---------------------------------------------------------------
# Base: común a todos los stages
# ---------------------------------------------------------------
FROM node:22-alpine AS base
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

# ---------------------------------------------------------------
# deps: instala node_modules (capa cacheada por package-lock.json)
# ---------------------------------------------------------------
FROM base AS deps
COPY package.json package-lock.json ./
RUN npm ci

# ---------------------------------------------------------------
# dev: fuente completa + node_modules, corre `next dev` con HMR.
# En compose se monta el código por encima con bind mount.
# ---------------------------------------------------------------
FROM base AS dev
COPY --from=deps /app/node_modules ./node_modules
COPY . .
EXPOSE 3000
CMD ["npm", "run", "dev"]

# ---------------------------------------------------------------
# build: compila el bundle de producción (output: standalone)
# ---------------------------------------------------------------
FROM base AS build
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# ---------------------------------------------------------------
# prod: imagen mínima solo con lo necesario para correr server.js
# ---------------------------------------------------------------
FROM base AS prod
ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
COPY --from=build /app/public ./public
EXPOSE 3000
CMD ["node", "server.js"]
