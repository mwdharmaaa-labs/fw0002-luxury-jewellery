import type {
  AppointmentPayload,
  AppointmentRecord,
  CartSnapshot,
  CatalogFilters,
  Category,
  OrderRecord,
  Product,
  ProductFacets,
} from '@/core/types';

const SESSION_KEY = 'veral_cart_session';

function getStoredSession(): string | null {
  try {
    return window.localStorage.getItem(SESSION_KEY);
  } catch {
    return null;
  }
}

function storeSession(sessionId: string): void {
  try {
    window.localStorage.setItem(SESSION_KEY, sessionId);
  } catch {
    // Ignore storage restriction in private contexts.
  }
}

async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  const session = getStoredSession();
  if (session) {
    headers.set('X-Cart-Session', session);
  }

  const res = await fetch(path, { ...init, headers });
  const returnedSession = res.headers.get('X-Cart-Session');
  if (returnedSession) {
    storeSession(returnedSession);
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message = data?.error?.message || `Request failed (${res.status})`;
    throw new Error(message);
  }
  if (data?.sessionId) {
    storeSession(data.sessionId);
  }
  return data as T;
}

export function fetchCategories(): Promise<{ categories: Category[] }> {
  return apiRequest('/api/categories');
}

export function fetchProducts(
  filters: CatalogFilters,
): Promise<{ products: Product[]; facets: ProductFacets; total: number }> {
  const params = new URLSearchParams();
  if (filters.category !== 'all') params.set('category', filters.category);
  if (filters.metal !== 'all') params.set('metal', filters.metal);
  if (filters.gemstone !== 'all') params.set('gemstone', filters.gemstone);
  if (filters.search.trim()) params.set('search', filters.search.trim());
  params.set('sort', filters.sort);
  return apiRequest(`/api/products?${params.toString()}`);
}

export function fetchProductDetail(
  slug: string,
): Promise<{ product: Product; related: Product[] }> {
  return apiRequest(`/api/products/${encodeURIComponent(slug)}`);
}

export function fetchCart(): Promise<CartSnapshot> {
  return apiRequest('/api/cart');
}

export function addToCart(
  productId: number,
  quantity = 1,
  ringSize = 'Standard',
): Promise<CartSnapshot> {
  return apiRequest('/api/cart/items', {
    method: 'POST',
    body: JSON.stringify({ productId, quantity, ringSize }),
  });
}

export function updateCartQuantity(itemId: number, quantity: number): Promise<CartSnapshot> {
  return apiRequest(`/api/cart/items/${itemId}`, {
    method: 'PATCH',
    body: JSON.stringify({ quantity }),
  });
}

export function removeCartItem(itemId: number): Promise<CartSnapshot> {
  return apiRequest(`/api/cart/items/${itemId}`, { method: 'DELETE' });
}

export interface PlaceOrderPayload {
  customerName: string;
  customerEmail: string;
  shippingAddress: string;
  city: string;
  country: string;
  postalCode: string;
  notes?: string;
}

export function placeOrder(
  payload: PlaceOrderPayload,
  idempotencyKey: string,
): Promise<{ order: OrderRecord; idempotent: boolean }> {
  return apiRequest('/api/orders', {
    method: 'POST',
    headers: { 'Idempotency-Key': idempotencyKey },
    body: JSON.stringify(payload),
  });
}

export function bookAppointment(
  payload: AppointmentPayload,
): Promise<{ appointment: AppointmentRecord }> {
  return apiRequest('/api/appointments', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function subscribeNewsletter(
  email: string,
): Promise<{ subscribed: boolean; alreadySubscribed: boolean; message: string }> {
  return apiRequest('/api/newsletter', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}
