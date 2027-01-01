import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { openDatabase } from './db.mjs';
import { seedDatabase } from './seed.mjs';
import { sendError, sendJson, serveStatic } from './http-utils.mjs';
import { handleCatalogRoutes } from './routes-catalog.mjs';
import { handleCartRoutes } from './routes-cart.mjs';
import { handleOrderRoutes } from './routes-orders.mjs';
import { handleConciergeRoutes } from './routes-concierge.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.resolve(__dirname, '../dist');

export function createAppServer({ dbPath = process.env.DB_PATH || path.resolve(__dirname, '../data/veral.sqlite') } = {}) {
  const db = openDatabase(dbPath);
  seedDatabase(db);

  const server = http.createServer(async (req, res) => {
    try {
      const host = req.headers.host || '127.0.0.1';
      const url = new URL(req.url || '/', `http://${host}`);

      if (req.method === 'GET' && url.pathname === '/healthz') {
        const count = db.prepare('SELECT COUNT(*) AS count FROM products').get().count;
        sendJson(res, 200, { status: 'ok', service: 'veral-luxury-jewellery', products: count });
        return;
      }

      if (handleCatalogRoutes(req, res, url, db)) return;
      if (await handleCartRoutes(req, res, url, db)) return;
      if (await handleOrderRoutes(req, res, url, db)) return;
      if (await handleConciergeRoutes(req, res, url, db)) return;

      if (url.pathname.startsWith('/api/')) {
        sendError(res, 404, 'API endpoint not found', 'NOT_FOUND');
        return;
      }

      serveStatic(res, DIST_DIR, url.pathname);
    } catch (err) {
      const status = err && Number.isInteger(err.status) ? err.status : 500;
      const message = status === 500 ? 'Internal server error' : err.message;
      if (status === 500) {
        console.error('[server error]', err);
      }
      sendError(res, status, message, status === 500 ? 'INTERNAL_ERROR' : 'REQUEST_ERROR');
    }
  });

  server.on('close', () => {
    try {
      db.close();
    } catch {
      // Ignore already-closed database during teardown.
    }
  });

  return server;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT || 8080);
  const host = process.env.HOST || '0.0.0.0';
  const server = createAppServer();

  server.listen(port, host, () => {
    console.log(`[veral] Server listening on http://${host}:${port}`);
  });

  const shutdown = () => {
    server.close(() => process.exit(0));
  };
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}
