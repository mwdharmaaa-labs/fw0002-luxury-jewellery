import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
};

export function sendJson(res, status, payload, extraHeaders = {}) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'X-Content-Type-Options': 'nosniff',
    ...extraHeaders,
  });
  res.end(body);
}

export function sendError(res, status, message, code = 'BAD_REQUEST') {
  sendJson(res, status, { error: { code, message } });
}

export async function readJsonBody(req, maxBytes = 64 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        req.destroy();
        reject(Object.assign(new Error('Request payload too large'), { status: 413 }));
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (chunks.length === 0) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
      } catch {
        reject(Object.assign(new Error('Invalid JSON payload'), { status: 400 }));
      }
    });
    req.on('error', reject);
  });
}

export function parseSessionId(req) {
  const headerVal = req.headers['x-cart-session'];
  if (typeof headerVal === 'string' && /^[a-zA-Z0-9_-]{12,64}$/.test(headerVal)) {
    return { sessionId: headerVal, isNew: false };
  }
  const cookieHeader = req.headers.cookie || '';
  const match = cookieHeader.match(/(?:^|;\s*)veral_session=([a-zA-Z0-9_-]{12,64})/);
  if (match) {
    return { sessionId: match[1], isNew: false };
  }
  return { sessionId: crypto.randomBytes(18).toString('base64url'), isNew: true };
}

export function sessionHeaders(sessionId, isNew) {
  if (!isNew) return {};
  return {
    'X-Cart-Session': sessionId,
    'Set-Cookie': `veral_session=${sessionId}; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000`,
  };
}

export function serveStatic(res, distDir, pathname) {
  const safePath = path.normalize(decodeURIComponent(pathname)).replace(/^(\.\.[/\\])+/, '');
  let filePath = path.join(distDir, safePath === '/' ? 'index.html' : safePath);

  if (!filePath.startsWith(distDir)) {
    sendError(res, 403, 'Forbidden', 'FORBIDDEN');
    return;
  }

  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    if (path.extname(safePath) !== '') {
      sendError(res, 404, 'Asset not found', 'NOT_FOUND');
      return;
    }
    filePath = path.join(distDir, 'index.html');
  }

  if (!fs.existsSync(filePath)) {
    sendError(res, 404, 'Build output not found', 'NOT_FOUND');
    return;
  }

  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';
  const cacheControl =
    ext === '.html' ? 'no-cache' : 'public, max-age=604800, immutable';

  res.writeHead(200, {
    'Content-Type': contentType,
    'Cache-Control': cacheControl,
    'X-Content-Type-Options': 'nosniff',
  });
  fs.createReadStream(filePath).pipe(res);
}
