# Income Estimator

Next.js 16 + MongoDB, running entirely in Docker (no need to install Node or Mongo on the machine).

## Stack

- **Frontend/backend:** Next.js 16 (App Router, Turbopack, TypeScript, Tailwind 4)
- **Database:** MongoDB 8 + Mongo Express (web UI)
- **Runtime:** Docker / Docker Compose — the whole stack runs in containers

## Requirements

- Docker Desktop (or Docker Engine + Compose v2)

## Development

```sh
docker compose up
```

- App: http://localhost:3000 (hot reload: edit the code and it reloads automatically)
- Mongo Express: http://localhost:8081

The code is mounted from the host machine (bind mount), so you edit in your editor and the container reloads. `node_modules` and `.next` live in internal volumes to avoid mixing Windows binaries with Linux ones.

**If you change `package.json`** (add/update dependencies), recreate the containers so `npm` runs inside the image:

```sh
docker compose up --build
```

## Production

```sh
docker compose -f docker-compose.yml up --build -d
```

That command ignores `docker-compose.override.yml` (the development one) and uses the `prod` image from the Dockerfile: optimized build with `output: standalone` and only the files needed to run `server.js`.

## Useful commands

```sh
docker compose logs -f next        # view app logs
docker compose ps                  # service status
docker compose down                # stop everything (Mongo data persists)
docker compose down -v             # stop and DELETE Mongo data
docker compose exec next sh        # shell inside the app container
docker compose exec mongo mongosh  # MongoDB shell
```

## Docker structure

| File | Role |
| --- | --- |
| `Dockerfile` | Multi-stage: `deps` → `dev` / `build` → `prod` |
| `docker-compose.yml` | Base = production profile (mongo, mongo-express, next) |
| `docker-compose.override.yml` | Development: bind mount + `next dev`, loaded automatically by `docker compose up` |
| `.dockerignore` | Keeps `node_modules`, `.next`, and `.env*` out of the build context |

The `MONGODB_URI` variable and the `MONGODB_DB` database name are injected from docker-compose (`mongodb://mongo:27017` and `income-estimator`); services communicate through the compose service name (`mongo`), never through localhost.
