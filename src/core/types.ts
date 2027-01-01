export interface Category {
  id: number;
  slug: string;
  name: string;
  tagline: string;
  imageUrl: string;
  productCount: number;
}

export interface Product {
  id: number;
  slug: string;
  sku: string;
  name: string;
  categorySlug: string;
  categoryName: string;
  collectionName: string;
  metal: string;
  gemstone: string;
  carat: string;
  priceCents: number;
  comparePriceCents: number | null;
  stockQty: number;
  isFeatured: boolean;
  isNew: boolean;
  badge: string | null;
  description: string;
  craftsmanshipNotes: string;
  dimensions: string;
  certificateId: string;
  imageUrl: string;
  createdAt: string;
}

export interface ProductFacets {
  metals: string[];
  gemstones: string[];
}

export interface CartItem {
  id: number;
  productId: number;
  slug: string;
  sku: string;
  name: string;
  ringSize: string;
  quantity: number;
  unitPriceCents: number;
  lineTotalCents: number;
  stockQty: number;
  imageUrl: string;
  metal: string;
  gemstone: string;
  carat: string;
}

export interface CartSnapshot {
  sessionId: string;
  items: CartItem[];
  itemCount: number;
  subtotalCents: number;
  insuranceCents: number;
  totalCents: number;
}

export interface OrderItem {
  id: number;
  productId: number;
  productName: string;
  sku: string;
  ringSize: string;
  unitPriceCents: number;
  quantity: number;
  lineTotalCents: number;
}

export interface OrderRecord {
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  shippingAddress: string;
  city: string;
  country: string;
  postalCode: string;
  notes: string;
  subtotalCents: number;
  insuranceCents: number;
  totalCents: number;
  status: string;
  createdAt: string;
  items: OrderItem[];
}

export interface AppointmentPayload {
  fullName: string;
  email: string;
  phone: string;
  boutique: string;
  preferredDate: string;
  preferredTime: string;
  interest: string;
  notes: string;
}

export interface AppointmentRecord {
  referenceCode: string;
  fullName: string;
  email: string;
  boutique: string;
  preferredDate: string;
  preferredTime: string;
  interest: string;
  status: string;
  createdAt: string;
}

export interface CatalogFilters {
  category: string;
  metal: string;
  gemstone: string;
  search: string;
  sort: 'featured' | 'price_asc' | 'price_desc' | 'newest';
}
