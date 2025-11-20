#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_DIR="$ROOT_DIR/backend"
FRONTEND_DIR="$ROOT_DIR/frontend"
DOCKERFILE="$ROOT_DIR/docker/postgres.Dockerfile"
IMAGE_NAME="ensolvers-postgres"
CONTAINER_NAME="ensolvers-pg"
POSTGRES_PORT=5432

BACKEND_PID=""
FRONTEND_PID=""

cleanup() {
  echo -e "\nShutting down app processes..."
  if [[ -n "${BACKEND_PID}" ]] && ps -p "${BACKEND_PID}" > /dev/null 2>&1; then
    kill "${BACKEND_PID}" >/dev/null 2>&1 || true
    wait "${BACKEND_PID}" 2>/dev/null || true
  fi
  if [[ -n "${FRONTEND_PID}" ]] && ps -p "${FRONTEND_PID}" > /dev/null 2>&1; then
    kill "${FRONTEND_PID}" >/dev/null 2>&1 || true
    wait "${FRONTEND_PID}" 2>/dev/null || true
  fi
  echo "Backend and frontend stopped. (Postgres container left running)."
}
trap cleanup EXIT

require_command() {
  if ! command -v "$1" >/dev/null 2>&1; then
    echo "Error: '$1' is required but was not found in PATH." >&2
    exit 1
  fi
}

ensure_docker_image() {
  if ! docker image inspect "$IMAGE_NAME" >/dev/null 2>&1; then
    echo "Building Postgres image '$IMAGE_NAME'..."
    docker build -f "$DOCKERFILE" -t "$IMAGE_NAME" "$ROOT_DIR"
  else
    echo "Docker image '$IMAGE_NAME' already exists."
  fi
}

ensure_docker_container() {
  if ! docker ps -a --format '{{.Names}}' | grep -q "^${CONTAINER_NAME}$"; then
    echo "Creating Postgres container '$CONTAINER_NAME' (port $POSTGRES_PORT)..."
    docker run -d --name "$CONTAINER_NAME" -p ${POSTGRES_PORT}:5432 "$IMAGE_NAME" >/dev/null
  elif ! docker ps --format '{{.Names}}' | grep -q "^${CONTAINER_NAME}$"; then
    echo "Starting existing Postgres container '$CONTAINER_NAME'..."
    docker start "$CONTAINER_NAME" >/dev/null
  else
    echo "Postgres container '$CONTAINER_NAME' already running."
  fi
}

wait_for_postgres() {
  echo -n "Waiting for Postgres to accept connections"
  for _ in {1..30}; do
    if docker exec "$CONTAINER_NAME" pg_isready -U postgres -d ensolvers >/dev/null 2>&1; then
      echo -e "\nPostgres is ready."
      return
    fi
    echo -n '.'
    sleep 1
  done
  echo -e "\nPostgres failed to start in time." >&2
  exit 1
}

install_frontend_deps_if_needed() {
  if [[ ! -d "$FRONTEND_DIR/node_modules" ]]; then
    echo "Installing frontend dependencies..."
    (cd "$FRONTEND_DIR" && npm install)
  fi
}

start_backend() {
  echo "Starting backend (Spring Boot) on port 8080..."
  (cd "$BACKEND_DIR" && ./mvnw spring-boot:run)
}

start_frontend() {
  echo "Starting frontend (Vite) on port 5173..."
  (cd "$FRONTEND_DIR" && npm run dev -- --host)
}

main() {
  require_command docker
  require_command npm
  require_command java

  ensure_docker_image
  ensure_docker_container
  wait_for_postgres
  install_frontend_deps_if_needed

  start_backend &
  BACKEND_PID=$!

  start_frontend &
  FRONTEND_PID=$!

  echo "\nBackend PID: $BACKEND_PID"
  echo "Frontend PID: $FRONTEND_PID"
  echo "Use Ctrl+C to stop both processes."

  wait "$BACKEND_PID" "$FRONTEND_PID"
}

main "$@"
