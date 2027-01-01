import {
  parseSessionId,
  readJsonBody,
  sendError,
  sendJson,
  sessionHeaders,
} from './http-utils.mjs';

function resolveUnitPriceCents(basePriceCents, baseCaratStr, ringSize) {
  const baseMatch = String(baseCaratStr || '').match(/(\d+(?:\.\d+)?)/);
  const selectedMatch = String(ringSize || '').match(/(\d+(?:\.\d+)?)\s*ct/i);
  if (!baseMatch || !selectedMatch) return basePriceCents;

  const baseCarat = Number.parseFloat(baseMatch[1]);
  const selectedCarat = Number.parseFloat(selectedMatch[1]);
  if (!Number.isFinite(baseCarat) || baseCarat <= 0 || !Number.isFinite(selectedCarat)) {
    return basePriceCents;
  }

  const ratio = selectedCarat / baseCarat;
  if (Math.abs(ratio - 1) < 0.05) return basePriceCents;
  if (ratio < 0.9) return Math.round((basePriceCents * 0.78) / 10000) * 10000;
  if (ratio > 1.5) return Math.round((basePriceCents * 2.25) / 10000) * 10000;
  return basePriceCents;
}

export function loadCartSnapshot(db, sessionId) {
  const rows = db
    .prepare(
      `SELECT ci.id, ci.product_id, ci.ring_size, ci.quantity,
              p.slug, p.sku, p.name, p.price_cents, p.stock_qty, p.image_url,
              p.metal, p.gemstone, p.carat
       FROM cart_items ci
       JOIN products p ON p.id = ci.product_id
       WHERE ci.session_id = ?
       ORDER BY ci.id ASC`,
    )
    .all(sessionId);

  let subtotalCents = 0;
  let itemCount = 0;
  const items = rows.map((r) => {
    const unitPriceCents = resolveUnitPriceCents(r.price_cents, r.carat, r.ring_size);
    const lineTotalCents = unitPriceCents * r.quantity;
    subtotalCents += lineTotalCents;
    itemCount += r.quantity;
    return {
      id: r.id,
      productId: r.product_id,
      slug: r.slug,
      sku: r.sku,
      name: r.name,
      ringSize: r.ring_size,
      quantity: r.quantity,
      unitPriceCents,
      lineTotalCents,
      stockQty: r.stock_qty,
      imageUrl: r.image_url,
      metal: r.metal,
      gemstone: r.gemstone,
      carat: r.carat,
    };
  });

  // Complimentary armored insured shipping for all orders over $5,000
  const insuranceCents = subtotalCents === 0 || subtotalCents >= 500000 ? 0 : 12000;
  const totalCents = subtotalCents + insuranceCents;

  return {
    sessionId,
    items,
    itemCount,
    subtotalCents,
    insuranceCents,
    totalCents,
  };
}

export async function handleCartRoutes(req, res, url, db) {
  const { pathname } = url;
  if (!pathname.startsWith('/api/cart')) return false;

  const { sessionId, isNew } = parseSessionId(req);
  const headers = sessionHeaders(sessionId, isNew);

  if (req.method === 'GET' && pathname === '/api/cart') {
    sendJson(res, 200, loadCartSnapshot(db, sessionId), headers);
    return true;
  }

  if (req.method === 'POST' && pathname === '/api/cart/items') {
    const body = await readJsonBody(req);
    const productId = Number(body.productId);
    const quantity = body.quantity === undefined ? 1 : Number(body.quantity);
    const ringSize = typeof body.ringSize === 'string' && body.ringSize.trim()
      ? body.ringSize.trim().slice(0, 24)
      : 'Standard';

    if (!Number.isInteger(productId) || productId <= 0) {
      sendError(res, 400, 'Valid productId is required', 'INVALID_PRODUCT');
      return true;
    }
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
      sendError(res, 400, 'Quantity must be between 1 and 10', 'INVALID_QUANTITY');
      return true;
    }

    const product = db.prepare('SELECT id, stock_qty, name FROM products WHERE id = ?').get(productId);
    if (!product) {
      sendError(res, 404, 'Product not found', 'PRODUCT_NOT_FOUND');
      return true;
    }

    const existing = db
      .prepare('SELECT id, quantity FROM cart_items WHERE session_id = ? AND product_id = ? AND ring_size = ?')
      .get(sessionId, productId, ringSize);

    const nextQty = existing ? existing.quantity + quantity : quantity;
    if (nextQty > product.stock_qty) {
      sendError(
        res,
        409,
        `Only ${product.stock_qty} piece(s) of ${product.name} available in the vault.`,
        'INSUFFICIENT_STOCK',
      );
      return true;
    }

    if (existing) {
      db.prepare("UPDATE cart_items SET quantity = ?, updated_at = datetime('now') WHERE id = ?").run(
        nextQty,
        existing.id,
      );
    } else {
      db.prepare('INSERT INTO cart_items (session_id, product_id, ring_size, quantity) VALUES (?, ?, ?, ?)').run(
        sessionId,
        productId,
        ringSize,
        quantity,
      );
    }

    sendJson(res, 200, loadCartSnapshot(db, sessionId), headers);
    return true;
  }

  const itemMatch = pathname.match(/^\/api\/cart\/items\/(\d+)$/);
  if (itemMatch && req.method === 'PATCH') {
    const itemId = Number(itemMatch[1]);
    const body = await readJsonBody(req);
    const quantity = Number(body.quantity);

    if (!Number.isInteger(quantity) || quantity < 0 || quantity > 10) {
      sendError(res, 400, 'Quantity must be between 0 and 10', 'INVALID_QUANTITY');
      return true;
    }

    const existing = db
      .prepare(
        `SELECT ci.id, p.stock_qty, p.name
         FROM cart_items ci
         JOIN products p ON p.id = ci.product_id
         WHERE ci.id = ? AND ci.session_id = ?`,
      )
      .get(itemId, sessionId);

    if (!existing) {
      sendError(res, 404, 'Bag item not found', 'ITEM_NOT_FOUND');
      return true;
    }

    if (quantity === 0) {
      db.prepare('DELETE FROM cart_items WHERE id = ? AND session_id = ?').run(itemId, sessionId);
    } else {
      if (quantity > existing.stock_qty) {
        sendError(
          res,
          409,
          `Only ${existing.stock_qty} piece(s) of ${existing.name} available.`,
          'INSUFFICIENT_STOCK',
        );
        return true;
      }
      db.prepare("UPDATE cart_items SET quantity = ?, updated_at = datetime('now') WHERE id = ?").run(
        quantity,
        itemId,
      );
    }

    sendJson(res, 200, loadCartSnapshot(db, sessionId), headers);
    return true;
  }

  if (itemMatch && req.method === 'DELETE') {
    const itemId = Number(itemMatch[1]);
    const result = db.prepare('DELETE FROM cart_items WHERE id = ? AND session_id = ?').run(itemId, sessionId);
    if (result.changes === 0) {
      sendError(res, 404, 'Bag item not found', 'ITEM_NOT_FOUND');
      return true;
    }
    sendJson(res, 200, loadCartSnapshot(db, sessionId), headers);
    return true;
  }

  return false;
}
