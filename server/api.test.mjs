import test from 'node:test';
import assert from 'node:assert/strict';
import { createAppServer } from './index.mjs';

async function startTestServer() {
  const server = createAppServer({ dbPath: ':memory:' });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  return {
    baseUrl: `http://127.0.0.1:${port}`,
    close: () => new Promise((resolve) => server.close(resolve)),
  };
}

test('healthz, categories, and product filters work end-to-end', async () => {
  const { baseUrl, close } = await startTestServer();
  try {
    const health = await fetch(`${baseUrl}/healthz`);
    assert.equal(health.status, 200);
    const healthJson = await health.json();
    assert.equal(healthJson.status, 'ok');
    assert.equal(healthJson.products, 7);

    const catRes = await fetch(`${baseUrl}/api/categories`);
    assert.equal(catRes.status, 200);
    const { categories } = await catRes.json();
    assert.equal(categories.length, 4);

    const ringRes = await fetch(`${baseUrl}/api/products?category=rings&sort=price_desc`);
    const { products } = await ringRes.json();
    assert.equal(products.length, 2);
    assert.ok(products[0].priceCents >= products[1].priceCents);

    const detailRes = await fetch(`${baseUrl}/api/products/${products[0].slug}`);
    assert.equal(detailRes.status, 200);
    const detail = await detailRes.json();
    assert.equal(detail.product.sku, products[0].sku);
    assert.ok(Array.isArray(detail.related));
  } finally {
    await close();
  }
});

test('cart CRUD, stock limit, and idempotent order checkout succeed', async () => {
  const { baseUrl, close } = await startTestServer();
  try {
    const sessionHeaders = {
      'Content-Type': 'application/json',
      'X-Cart-Session': 'test_session_veral_001',
    };

    const listRes = await fetch(`${baseUrl}/api/products`);
    const { products } = await listRes.json();
    const target = products.find((p) => p.slug === 'aureole-cabochon-collar');
    assert.equal(target.stockQty, 2);

    const overStockRes = await fetch(`${baseUrl}/api/cart/items`, {
      method: 'POST',
      headers: sessionHeaders,
      body: JSON.stringify({ productId: target.id, quantity: 3 }),
    });
    assert.equal(overStockRes.status, 409);

    const addRes = await fetch(`${baseUrl}/api/cart/items`, {
      method: 'POST',
      headers: sessionHeaders,
      body: JSON.stringify({ productId: target.id, quantity: 1 }),
    });
    assert.equal(addRes.status, 200);
    const cartAfterAdd = await addRes.json();
    assert.equal(cartAfterAdd.itemCount, 1);
    assert.equal(cartAfterAdd.insuranceCents, 0);

    const idempKey = 'idem-veral-order-0001';
    const orderPayload = {
      customerName: 'Elena Hartono',
      customerEmail: 'elena@example.com',
      shippingAddress: '12 Jalan Sudirman',
      city: 'Jakarta',
      country: 'Indonesia',
      postalCode: '10220',
    };

    const orderRes1 = await fetch(`${baseUrl}/api/orders`, {
      method: 'POST',
      headers: { ...sessionHeaders, 'Idempotency-Key': idempKey },
      body: JSON.stringify(orderPayload),
    });
    assert.equal(orderRes1.status, 201);
    const order1 = await orderRes1.json();
    assert.match(order1.order.orderNumber, /^VRL-\d{4}-[A-F0-9]{6}$/);

    const orderRes2 = await fetch(`${baseUrl}/api/orders`, {
      method: 'POST',
      headers: { ...sessionHeaders, 'Idempotency-Key': idempKey },
      body: JSON.stringify(orderPayload),
    });
    assert.equal(orderRes2.status, 200);
    const order2 = await orderRes2.json();
    assert.equal(order2.idempotent, true);
    assert.equal(order2.order.orderNumber, order1.order.orderNumber);

    const updatedProductRes = await fetch(`${baseUrl}/api/products/${target.slug}`);
    const updatedProduct = await updatedProductRes.json();
    assert.equal(updatedProduct.product.stockQty, 1);
  } finally {
    await close();
  }
});

test('appointments and newsletter endpoints validate and persist', async () => {
  const { baseUrl, close } = await startTestServer();
  try {
    const aptRes = await fetch(`${baseUrl}/api/appointments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Marcus Chen',
        email: 'marcus@example.com',
        phone: '+65 8123 4567',
        boutique: 'Singapore - Orchard Road',
        preferredDate: '2027-02-14',
        preferredTime: '14:00',
        interest: 'High Jewellery',
      }),
    });
    assert.equal(aptRes.status, 201);
    const { appointment } = await aptRes.json();
    assert.match(appointment.referenceCode, /^APT-[A-F0-9]{6}$/);

    const sub1 = await fetch(`${baseUrl}/api/newsletter`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'collector@example.com' }),
    });
    assert.equal(sub1.status, 201);

    const sub2 = await fetch(`${baseUrl}/api/newsletter`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'collector@example.com' }),
    });
    assert.equal(sub2.status, 200);
    const sub2Json = await sub2.json();
    assert.equal(sub2Json.alreadySubscribed, true);
  } finally {
    await close();
  }
});

test('cart resolves dynamic carat tier pricing accurately', async () => {
  const { baseUrl, close } = await startTestServer();
  try {
    const listRes = await fetch(`${baseUrl}/api/products?category=rings`);
    const { products } = await listRes.json();
    const ring = products.find((p) => p.slug === 'veridian-emerald-solitaire-ring');

    const res = await fetch(`${baseUrl}/api/cart/items`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Cart-Session': 'test_carat_pricing_001',
      },
      body: JSON.stringify({
        productId: ring.id,
        quantity: 1,
        ringSize: '52 (US 6) / 4.21 ct',
      }),
    });
    assert.equal(res.status, 200);
    const cart = await res.json();
    assert.equal(cart.items[0].unitPriceCents, 3330000);
    assert.equal(cart.subtotalCents, 3330000);
    assert.equal(cart.totalCents, 3330000);
  } finally {
    await close();
  }
});
