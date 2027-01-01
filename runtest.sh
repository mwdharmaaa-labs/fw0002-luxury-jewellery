#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$PROJECT_DIR"
source scripts/resource-guard.sh

echo "[*] Running Node 24 SQLite API integration tests..."
docker run --rm --network none \
  --cpus="${CONTAINER_CPUS}" --memory="${CONTAINER_MEM_MB}m" --memory-swap="${CONTAINER_MEM_MB}m" \
  -v "${PROJECT_DIR}:/app" -w /app \
  node:24-alpine node --test server/api.test.mjs

echo "[*] Running frontend typecheck, unit tests, and production build..."
docker run --rm \
  --cpus="${CONTAINER_CPUS}" --memory="${CONTAINER_MEM_MB}m" --memory-swap="${CONTAINER_MEM_MB}m" \
  -v "${PROJECT_DIR}:/app" -w /app \
  node:24-alpine sh -c "npm run typecheck && npm run test && npm run build"

echo "[OK] All checks passed."
