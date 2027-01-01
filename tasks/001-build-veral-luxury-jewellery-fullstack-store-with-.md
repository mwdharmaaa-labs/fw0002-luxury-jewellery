---
id: "001"
title: "Build Veral luxury jewellery fullstack store with green gold palette"
type: "feature"
status: "in-progress"
created_at: "2027-01-01"
updated_at: "2027-01-01"
---

# [Feature] Build Veral luxury jewellery fullstack store with green gold palette

## Description
Build the third content project (`fw0002-luxury-jewellery`) matching the root structure of `fw0001-kanban-board`, with a luxury emerald green and antique gold palette, bespoke generated jewellery imagery, Node 24 built-in SQLite REST API, React 19 + TypeScript + Tailwind CSS v4 frontend, and Docker single-enter orchestration.

## Acceptance Criteria
- [x] Root structure matches `fw0001-kanban-board` (Dockerfile, docker-compose.yml, deploy.sh, redeploy.sh, runtest.sh, scripts/resource-guard.sh, server/, src/, tasks/, task-helper.sh)
- [x] Bespoke emerald green and 18k gold studio jewellery imagery generated under `public/images/`
- [x] Node 24 SQLite backend API supports catalog filtering, product details, session cart CRUD, stock validation, idempotent order checkout, private viewing appointments, and newsletter subscriptions
- [x] Frontend UI implements emerald green and gold luxury palette with zero emojis, zero em dashes, and styled custom-chevron select controls
- [x] API integration tests, TypeScript typecheck, Vitest unit tests, and production build pass in Docker
- [x] Containerized deployment smoke test passes `/healthz` and `/api/products`
- [x] Ephemeral Docker cleanup executed and verified (13.29GB build cache pruned)
- [x] Repository committed and pushed to both `devv` and `main` on `origin`
