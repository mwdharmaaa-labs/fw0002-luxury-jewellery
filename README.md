# Veral Fine Jewellery

Fullstack luxury jewellery storefront designed in an emerald green and antique gold palette, built with React 19, TypeScript, Tailwind CSS v4, Vite 8, and a Node 24 built-in SQLite (`node:sqlite`) REST API.

## Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Vite 8
- **Backend**: Node 24 HTTP server + `node:sqlite` (WAL mode, foreign keys, transactional order checkout with idempotency keys)
- **Testing**: `node:test` API integration suite + Vitest & Testing Library component/unit tests
- **Containerization**: Multi-stage non-root Alpine Docker image with read-only rootfs and dynamic 50% host resource guard

## Features

- Curated emerald & 18k gold catalog across Rings, Necklaces, Bracelets, and Earrings
- Live filtering by category, gemstone, search query, and sort order backed by SQLite
- Vault detail modal with GIA/SSEF certificate ID, ring size selector, craftsmanship notes, and companion creations
- Persistent session shopping bag drawer with real-time stock validation and complimentary insured courier threshold
- Transactional order reservation checkout with `Idempotency-Key` protection and instant order receipt
- Private salon viewing booking form across five international boutiques and private journal newsletter signup

## Quick Start

```bash
# Run API integration tests, typecheck, unit tests, and production build inside Docker
./runtest.sh

# Build and launch the containerized app on http://127.0.0.1:4192
./deploy.sh

# Rebuild cleanly from scratch
./redeploy.sh
```

## API Endpoints

- `GET /healthz`
- `GET /api/categories`
- `GET /api/products?category=&metal=&gemstone=&search=&sort=`
- `GET /api/products/:slug`
- `GET /api/cart`
- `POST /api/cart/items`
- `PATCH /api/cart/items/:id`
- `DELETE /api/cart/items/:id`
- `POST /api/orders` (supports `Idempotency-Key` header)
- `GET /api/orders/:orderNumber`
- `POST /api/appointments`
- `POST /api/newsletter`
