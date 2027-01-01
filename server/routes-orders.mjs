import crypto from 'node:crypto';
import {
  parseSessionId,
  readJsonBody,
  sendError,
  sendJson,
  sessionHeaders,
} from './http-utils.mjs';
import { loadCartSnapshot } from './routes-cart.mjs';

function formatOrder(db, orderRow) {
  const items = db
    .prepare(
      `SELECT id, product_id, product_name, sku, ring_size, unit_price_cents, quantity, line_total_cents
       FROM order_items
       WHERE order_id = ?
       ORDER BY id ASC`,
    )
    .all(orderRow.id);

  return {
    orderNumber: orderRow.order_number,
    customerName: orderRow.customer_name,
    customerEmail: orderRow.customer_email,
    shippingAddress: orderRow.shipping_address,
    city: orderRow.city,
    country: orderRow.country,
    postalCode: orderRow.postal_code,
    notes: orderRow.notes,
    subtotalCents: orderRow.subtotal_cents,
    insuranceCents: orderRow.insurance_cents,
    totalCents: orderRow.total_cents,
    status: orderRow.status,
    createdAt: orderRow.created_at,
    items: items.map((item) => ({
      id: item.id,
      productId: item.product_id,
      productName: item.product_name,
      sku: item.sku,
      ringSize: item.ring_size,
      unitPriceCents: item.unit_price_cents,
      quantity: item.quantity,
      lineTotalCents: item.line_total_cents,
    })),
  };
}

function generateOrderNumber() {
  const code = crypto.randomBytes(3).toString('hex').toUpperCase();
  const year = new Date().getUTCFullYear();
  return `VRL-${year}-${code}`;
}

export async function handleOrderRoutes(req, res, url, db) {
  const { pathname } = url;

  if (req.method === 'POST' && pathname === '/api/orders') {
    const { sessionId, isNew } = parseSessionId(req);
    const headers = sessionHeaders(sessionId, isNew);
    const rawKey = req.headers['idempotency-key'];
    const idempotencyKey =
      typeof rawKey === 'string' && rawKey.trim().length >= 8 ? rawKey.trim().slice(0, 80) : null;

    if (idempotencyKey) {
      const existingOrder = db
        .prepare('SELECT * FROM orders WHERE idempotency_key = ?')
        .get(idempotencyKey);
      if (existingOrder) {
        sendJson(res, 200, { order: formatOrder(db, existingOrder), idempotent: true }, headers);
        return true;
      }
    }

    const body = await readJsonBody(req);
    const customerName = String(body.customerName || '').trim();
    const customerEmail = String(body.customerEmail || '').trim().toLowerCase();
    const shippingAddress = String(body.shippingAddress || '').trim();
    const city = String(body.city || '').trim();
    const country = String(body.country || '').trim();
    const postalCode = String(body.postalCode || '').trim();
    const notes = String(body.notes || '').trim().slice(0, 500);

    if (!customerName || customerName.length < 2) {
      sendError(res, 400, 'Please enter your full name.', 'VALIDATION_ERROR');
      return true;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) {
      sendError(res, 400, 'Please enter a valid email address.', 'VALIDATION_ERROR');
      return true;
    }
    if (!shippingAddress || !city || !country || !postalCode) {
      sendError(res, 400, 'Complete shipping address is required.', 'VALIDATION_ERROR');
      return true;
    }

    const cart = loadCartSnapshot(db, sessionId);
    if (cart.items.length === 0) {
      sendError(res, 400, 'Your shopping bag is empty.', 'EMPTY_CART');
      return true;
    }

    db.exec('BEGIN IMMEDIATE');
    try {
      for (const item of cart.items) {
        const product = db.prepare('SELECT stock_qty, name FROM products WHERE id = ?').get(item.productId);
        if (!product || product.stock_qty < item.quantity) {
          db.exec('ROLLBACK');
          sendError(
            res,
            409,
            `Insufficient vault stock for ${item.name}. Please adjust quantity.`,
            'INSUFFICIENT_STOCK',
          );
          return true;
        }
      }

      const orderNumber = generateOrderNumber();
      const result = db
        .prepare(
          `INSERT INTO orders (
             order_number, session_id, customer_name, customer_email,
             shipping_address, city, country, postal_code, notes,
             subtotal_cents, insurance_cents, total_cents, status, idempotency_key
           ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'confirmed', ?)`,
        )
        .run(
          orderNumber,
          sessionId,
          customerName,
          customerEmail,
          shippingAddress,
          city,
          country,
          postalCode,
          notes,
          cart.subtotalCents,
          cart.insuranceCents,
          cart.totalCents,
          idempotencyKey,
        );

      const orderId = Number(result.lastInsertRowid);
      const insertOrderItem = db.prepare(
        `INSERT INTO order_items (
           order_id, product_id, product_name, sku, ring_size,
           unit_price_cents, quantity, line_total_cents
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      );
      const decrementStock = db.prepare('UPDATE products SET stock_qty = stock_qty - ? WHERE id = ?');

      for (const item of cart.items) {
        insertOrderItem.run(
          orderId,
          item.productId,
          item.name,
          item.sku,
          item.ringSize,
          item.unitPriceCents,
          item.quantity,
          item.lineTotalCents,
        );
        decrementStock.run(item.quantity, item.productId);
      }

      db.prepare('DELETE FROM cart_items WHERE session_id = ?').run(sessionId);
      db.exec('COMMIT');

      const orderRow = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
      sendJson(res, 201, { order: formatOrder(db, orderRow), idempotent: false }, headers);
      return true;
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }
  }

  const orderMatch = pathname.match(/^\/api\/orders\/(VRL-\d{4}-[A-F0-9]{6})$/i);
  if (req.method === 'GET' && orderMatch) {
    const orderNumber = orderMatch[1].toUpperCase();
    const row = db.prepare('SELECT * FROM orders WHERE order_number = ?').get(orderNumber);
    if (!row) {
      sendError(res, 404, 'Order not found', 'ORDER_NOT_FOUND');
      return true;
    }
    sendJson(res, 200, { order: formatOrder(db, row) });
    return true;
  }

  return false;
}
