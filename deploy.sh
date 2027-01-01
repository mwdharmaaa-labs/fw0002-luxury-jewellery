#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$PROJECT_DIR"
source scripts/resource-guard.sh

export APP_PORT="${APP_PORT:-4192}"
docker compose up --build -d

echo "[*] Waiting for healthz at http://127.0.0.1:${APP_PORT}/healthz..."
for _ in $(seq 1 30); do
  if curl -fsS "http://127.0.0.1:${APP_PORT}/healthz" >/dev/null 2>&1; then
    echo "[OK] Veral Fine Jewellery running at http://127.0.0.1:${APP_PORT} (cap: ${DOCKER_CPU_LIMIT} CPU, ${DOCKER_MEM_LIMIT} RAM)"
    exit 0
  fi
  sleep 1
done

echo "[x] Healthcheck timed out." >&2
docker compose logs >&2
exit 1
