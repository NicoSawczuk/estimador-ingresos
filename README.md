# Estimador de Ingresos

Next.js 16 + MongoDB, corriendo todo en Docker (sin instalar Node ni Mongo en la máquina).

## Stack

- **Frontend/backend:** Next.js 16 (App Router, Turbopack, TypeScript, Tailwind 4)
- **Base de datos:** MongoDB 8 + Mongo Express (UI web)
- **Runtime:** Docker / Docker Compose — todo el stack vive en contenedores

## Requisitos

- Docker Desktop (o Docker Engine + Compose v2)

## Desarrollo

```sh
docker compose up
```

- App: http://localhost:3000 (hot reload: editás el código y se recarga solo)
- Mongo Express: http://localhost:8081

El código se monta desde la máquina (bind mount), así que editás en tu editor y el contenedor recarga. `node_modules` y `.next` quedan en volúmenes internos para no mezclar binarios de Windows con los de Linux.

**Si cambiás `package.json`** (agregás/actualizás dependencias), recreá los contenedores para que `npm corra` dentro de la imagen:

```sh
docker compose up --build
```

## Producción

```sh
docker compose -f docker-compose.yml up --build -d
```

Ese comando ignora `docker-compose.override.yml` (el de desarrollo) y usa la imagen `prod` del Dockerfile: build optimizado con `output: standalone` y solo los archivos necesarios para correr `server.js`.

## Comandos útiles

```sh
docker compose logs -f next        # ver logs de la app
docker compose ps                  # estado de los servicios
docker compose down                # parar todo (los datos de Mongo persisten)
docker compose down -v             # parar y BORRAR los datos de Mongo
docker compose exec next sh        # shell dentro del contenedor de la app
docker compose exec mongo mongosh  # shell de MongoDB
```

## Estructura Docker

| Archivo | Rol |
| --- | --- |
| `Dockerfile` | Multi-stage: `deps` → `dev` / `build` → `prod` |
| `docker-compose.yml` | Base = perfil producción (mongo, mongo-express, next) |
| `docker-compose.override.yml` | Desarrollo: bind mount + `next dev`, se carga solo con `docker compose up` |
| `.dockerignore` | Mantiene `node_modules`, `.next` y `.env*` fuera del build context |

La variable `MONGODB_URI` se inyecta desde docker-compose (`mongodb://mongo:27017/estimador-ingresos`); los servicios se comunican por el nombre de servicio dentro de la red de compose (`mongo`), nunca por localhost.
