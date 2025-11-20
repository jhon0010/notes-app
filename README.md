# Ensolvers Notes Challenge

This repository contains the Spring Boot backend (`backend/`), Vite + React frontend (`frontend/`), and helper Docker assets used to satisfy the Ensolvers notes exercise. Use the sections below as a quick reference for tooling, startup, authentication, and testing.

## Requirements

- Java 17+
- Node.js 18+
- npm 9+
- Docker 24+ (needed for the bundled Postgres container)

## One-command bootstrap

From the repo root run:

```bash
./start.sh
```

The script orchestrates the entire stack:

1. Builds and (re)uses the `ensolvers-pg` Postgres container defined under `docker/postgres.Dockerfile`.
2. Launches the Spring Boot API on port `8080`.
3. Launches the Vite dev server on port `5173` (reachable at http://localhost:5173).

Hit `Ctrl+C` to terminate the frontend/backend. The Postgres container remains running for faster restarts; stop it manually with `docker stop ensolvers-pg` when you need a clean slate.

## Authentication defaults

A simple login screen protects the SPA. Accounts live in the `users` table managed by Flyway (`V2__users.sql`). The preseeded admin credentials are:

- **Username:** `admin`
- **Password:** `ensolvers`

## Manual commands

### Backend

```bash
cd backend
./mvnw spring-boot:run
```

Override database settings inline if needed:

```bash
SPRING_DATASOURCE_URL=jdbc:postgresql://<host>:5432/ensolvers \
SPRING_DATASOURCE_USERNAME=<user> \
SPRING_DATASOURCE_PASSWORD=<pass> ./mvnw spring-boot:run
```

### Frontend

```bash
cd frontend
npm install
npm run dev -- --host
```

## Testing

- **Backend unit tests:** `cd backend && ./mvnw test` (requires access to Maven Central the first time to fetch the Surefire artifacts).
- **Frontend unit tests:** `cd frontend && npm run test` (compiles a minimal test build and executes the Node test runner over the generated JS).
- **Frontend production build smoke check:** `cd frontend && npm run build`.
