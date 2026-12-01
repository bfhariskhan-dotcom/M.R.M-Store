import {
  DEMO_CATEGORIES,
  DEMO_CONTENT,
  DEMO_PRODUCTS,
  DEMO_REVIEWS,
  DEMO_SETTINGS,
  resolveStoreAssetUrl,
} from '../data/demoData';
import { Category, Order, Product, ProductReview, SiteContent, StoreSettings } from '../types';

const DEMO_ORDERS_KEY = 'mrm_demo_orders_v1';
const DEMO_REVIEWS_KEY = 'mrm_demo_reviews_v1';

async function tryJsonFetch<T>(url: string, init?: RequestInit): Promise<T | null> {
  try {
    const res = await fetch(url, init);
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      return null;
    }
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data?.error || 'Request failed');
    }
    return data as T;
  } catch (err) {
    if (err instanceof Error && err.message && err.message !== 'Failed to fetch' && !err.message.includes('JSON')) {
      throw err;
    }
    return null;
  }
}

function normalizeProduct(product: Product): Product {
  return {
    ...product,
    images: (product.images || []).map(resolveStoreAssetUrl),
  };
}

function normalizeCategory(cat: Category): Category {
  return {
    ...cat,
    image: resolveStoreAssetUrl(cat.image),
  };
}

function normalizeContent(content: SiteContent): SiteContent {
  return {
    ...content,
    heroSlides: (content.heroSlides || []).map((slide) => ({
      ...slide,
      image: resolveStoreAssetUrl(slide.image),
    })),
  };
}

function readLocalOrders(): Order[] {
  try {
    const raw = localStorage.getItem(DEMO_ORDERS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeLocalOrders(orders: Order[]): void {
  try {
    localStorage.setItem(DEMO_ORDERS_KEY, JSON.stringify(orders.slice(0, 25)));
  } catch {
    // Ignore storage quota errors
  }
}

function readLocalReviews(slug: string): ProductReview[] {
  try {
    const raw = localStorage.getItem(DEMO_REVIEWS_KEY);
    const parsed: Record<string, ProductReview[]> = raw ? JSON.parse(raw) : {};
    return parsed[slug] || [];
  } catch {
    return [];
  }
}

function saveLocalReview(slug: string, review: ProductReview): void {
  try {
    const raw = localStorage.getItem(DEMO_REVIEWS_KEY);
    const parsed: Record<string, ProductReview[]> = raw ? JSON.parse(raw) : {};
    parsed[slug] = [review, ...(parsed[slug] || [])];
    localStorage.setItem(DEMO_REVIEWS_KEY, JSON.stringify(parsed));
  } catch {
    // Ignore storage quota errors
  }
}

export async function fetchBootstrapData(): Promise<{
  settings: StoreSettings;
  content: SiteContent;
  categories: Category[];
  hasBackend: boolean;
}> {
  try {
    const data = await tryJsonFetch<{
      settings?: StoreSettings;
      content?: SiteContent;
      categories?: Category[];
    }>('/api/bootstrap');

    if (data && Array.isArray(data.categories) && data.categories.length > 0) {
      return {
        settings: { ...DEMO_SETTINGS, ...(data.settings || {}) },
        content: normalizeContent({ ...DEMO_CONTENT, ...(data.content || {}) }),
        categories: data.categories.map(normalizeCategory),
        hasBackend: true,
      };
    }
  } catch {
    // Fall back cleanly to static showcase data
  }

  return {
    settings: DEMO_SETTINGS,
    content: DEMO_CONTENT,
    categories: DEMO_CATEGORIES,
    hasBackend: false,
  };
}

export interface ProductQueryParams {
  q?: string;
  category?: string;
  minPrice?: string;
  maxPrice?: string;
  inStock?: boolean;
  sort?: string;
  limit?: number;
}

export async function fetchCatalogProducts(
  params: ProductQueryParams,
  signal?: AbortSignal
): Promise<{ products: Product[]; total: number }> {
  const qs = new URLSearchParams();
  if (params.q?.trim()) qs.set('q', params.q.trim());
  if (params.category) qs.set('category', params.category);
  if (params.minPrice) qs.set('minPrice', params.minPrice);
  if (params.maxPrice) qs.set('maxPrice', params.maxPrice);
  if (params.inStock) qs.set('inStock', 'true');
  if (params.sort) qs.set('sort', params.sort);
  if (params.limit) qs.set('limit', String(params.limit));

  try {
    const data = await tryJsonFetch<{ products: Product[]; total: number }>(`/api/products?${qs.toString()}`, {
      signal,
    });
    if (data && Array.isArray(data.products)) {
      return {
        products: data.products.map(normalizeProduct),
        total: data.total ?? data.products.length,
      };
    }
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') throw err;
  }

  // Standalone Showcase Demo Filter
  let filtered = DEMO_PRODUCTS.filter((p) => p.is_published);

  if (params.category) {
    const catSlug = params.category.toLowerCase();
    filtered = filtered.filter((p) => (p.category_slug || '').toLowerCase() === catSlug);
  }

  if (params.q?.trim()) {
    const term = params.q.trim().toLowerCase();
    filtered = filtered.filter(
      (p) =>
        p.name.toLowerCase().includes(term) ||
        p.sku.toLowerCase().includes(term) ||
        (p.category_name || '').toLowerCase().includes(term) ||
        p.description.toLowerCase().includes(term) ||
        p.tags.some((t) => t.toLowerCase().includes(term))
    );
  }

  const min = params.minPrice ? Number(params.minPrice) : null;
  const max = params.maxPrice ? Number(params.maxPrice) : null;
  if (min !== null && !Number.isNaN(min)) {
    filtered = filtered.filter((p) => (p.sale_price ?? p.price) >= min);
  }
  if (max !== null && !Number.isNaN(max)) {
    filtered = filtered.filter((p) => (p.sale_price ?? p.price) <= max);
  }

  if (params.inStock) {
    filtered = filtered.filter((p) => p.stock > 0);
  }

  const sort = params.sort || 'newest';
  filtered = [...filtered].sort((a, b) => {
    const priceA = a.sale_price ?? a.price;
    const priceB = b.sale_price ?? b.price;
    if (sort === 'price_asc') return priceA - priceB;
    if (sort === 'price_desc') return priceB - priceA;
    if (sort === 'popular') {
      return Number(b.is_bestseller) - Number(a.is_bestseller) || Number(b.is_featured) - Number(a.is_featured);
    }
    return Number(b.is_featured) - Number(a.is_featured) || a.id - b.id;
  });

  const total = filtered.length;
  const limit = params.limit || 24;
  return {
    products: filtered.slice(0, limit),
    total,
  };
}

export async function fetchProductDetail(slug: string): Promise<{
  product: Product | null;
  reviews: ProductReview[];
  related: Product[];
}> {
  try {
    const data = await tryJsonFetch<{
      product?: Product;
      reviews?: ProductReview[];
      related?: Product[];
    }>(`/api/products/${encodeURIComponent(slug)}`);
    if (data?.product) {
      return {
        product: normalizeProduct(data.product),
        reviews: data.reviews || [],
        related: (data.related || []).map(normalizeProduct),
      };
    }
  } catch {
    // Fall back to demo catalog
  }

  const product = DEMO_PRODUCTS.find((p) => p.slug === slug) || null;
  if (!product) {
    return { product: null, reviews: [], related: [] };
  }

  const reviews = [...readLocalReviews(slug), ...(DEMO_REVIEWS[slug] || [])];
  const related = DEMO_PRODUCTS.filter((p) => p.category_id === product.category_id && p.id !== product.id).slice(0, 4);
  return { product, reviews, related };
}

export async function submitProductReview(
  slug: string,
  payload: { reviewer_name: string; rating: number; comment: string }
): Promise<ProductReview> {
  const data = await tryJsonFetch<{ review: ProductReview }>(`/api/products/${encodeURIComponent(slug)}/reviews`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (data?.review) return data.review;

  const product = DEMO_PRODUCTS.find((p) => p.slug === slug);
  const newReview: ProductReview = {
    id: Date.now(),
    product_id: product?.id || 0,
    reviewer_name: payload.reviewer_name.trim(),
    rating: payload.rating,
    comment: payload.comment.trim(),
    created_at: new Date().toISOString(),
  };
  saveLocalReview(slug, newReview);
  return newReview;
}

export async function placeStoreOrder(payload: {
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  address: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  notes: string;
  cartItems: {
    productId: number;
    slug: string;
    name: string;
    sku: string;
    image: string;
    price: number;
    quantity: number;
    selectedSize?: string;
    selectedColor?: string;
  }[];
  shippingFee: number;
  subtotal: number;
}): Promise<Order> {
  const data = await tryJsonFetch<{ order: Order }>('/api/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      customer_name: payload.customer_name,
      customer_phone: payload.customer_phone,
      customer_email: payload.customer_email,
      address: payload.address,
      city: payload.city,
      state: payload.state,
      postal_code: payload.postal_code,
      country: payload.country,
      notes: payload.notes,
      payment_method: 'cod',
      items: payload.cartItems.map((i) => ({
        productId: i.productId,
        quantity: i.quantity,
        selectedSize: i.selectedSize,
        selectedColor: i.selectedColor,
      })),
    }),
  });
  if (data?.order) return data.order;

  const orderNumber = `MRM-${Math.floor(100000 + Math.random() * 900000)}`;
  const now = new Date().toISOString();
  const demoOrder: Order = {
    id: Date.now(),
    order_number: orderNumber,
    customer_name: payload.customer_name,
    customer_phone: payload.customer_phone,
    customer_email: payload.customer_email,
    address: payload.address,
    city: payload.city,
    state: payload.state,
    postal_code: payload.postal_code,
    country: payload.country,
    notes: payload.notes,
    payment_method: 'cod',
    payment_status: 'Pending',
    order_status: 'Order Received',
    subtotal: payload.subtotal,
    shipping_fee: payload.shippingFee,
    discount_amount: 0,
    coupon_code: null,
    total: payload.subtotal + payload.shippingFee,
    items: payload.cartItems.map((i) => ({
      productId: i.productId,
      slug: i.slug,
      name: i.name,
      sku: i.sku,
      image: i.image,
      price: i.price,
      quantity: i.quantity,
      selectedSize: i.selectedSize,
      selectedColor: i.selectedColor,
    })),
    internal_notes: '',
    shipping_tracking: '',
    created_at: now,
    updated_at: now,
  };
  writeLocalOrders([demoOrder, ...readLocalOrders()]);
  return demoOrder;
}

export async function fetchOrderConfirmationByNumber(orderNumber: string): Promise<Order | null> {
  try {
    const data = await tryJsonFetch<{ order: Order }>(`/api/orders/confirmation/${encodeURIComponent(orderNumber)}`);
    if (data?.order) return data.order;
  } catch {
    // Fall back to local demo orders
  }
  const local = readLocalOrders();
  return local.find((o) => o.order_number.toLowerCase() === orderNumber.toLowerCase()) || null;
}

export async function trackStoreOrder(orderNumber: string, verification: string): Promise<Order | null> {
  const data = await tryJsonFetch<{ order: Order }>('/api/orders/track', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ orderNumber, verification }),
  });
  if (data?.order) return data.order;

  const ordKey = orderNumber.trim().toUpperCase();
  const verKey = verification.trim().toLowerCase();
  const local = readLocalOrders();
  return (
    local.find(
      (o) =>
        o.order_number.toUpperCase() === ordKey &&
        (o.customer_phone.toLowerCase() === verKey || o.customer_email.toLowerCase() === verKey)
    ) || null
  );
}

export async function submitNewsletterEmail(email: string): Promise<void> {
  const data = await tryJsonFetch<{ ok: boolean }>('/api/newsletter', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  });
  if (data?.ok) return;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('Please enter a valid email address.');
  }
}

export async function submitContactInquiry(payload: {
  name: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
}): Promise<void> {
  const data = await tryJsonFetch<{ ok: boolean }>('/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (data?.ok) return;
  if (!payload.name.trim() || !payload.phone.trim() || !payload.message.trim()) {
    throw new Error('Please fill in your name, phone, and message.');
  }
}
