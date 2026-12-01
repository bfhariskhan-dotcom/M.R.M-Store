import 'dotenv/config';
import express, { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { z } from 'zod';
import { createServer as createViteServer } from 'vite';
import { db, initDatabase, hashPassword, verifyPasswordHash } from './src/server/db.ts';

initDatabase();

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

// Ephemeral fallback key if SESSION_SECRET is unset (never hardcoded)
const SESSION_SIGNING_KEY = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

const PUBLIC_DIR = path.resolve(process.cwd(), 'public');
const UPLOADS_DIR = path.resolve(PUBLIC_DIR, 'uploads');
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

interface AdminTokenPayload {
  role: 'admin';
  iat: number;
  exp: number;
}

function signAdminToken(): string {
  const payload: AdminTokenPayload = {
    role: 'admin',
    iat: Date.now(),
    exp: Date.now() + 12 * 60 * 60 * 1000,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SIGNING_KEY).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyAdminToken(token: string): AdminTokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SESSION_SIGNING_KEY).update(encoded).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }
  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as AdminTokenPayload;
    if (payload.role !== 'admin' || Date.now() > payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Admin authentication required.' });
    return;
  }
  const token = auth.slice(7).trim();
  const verified = verifyAdminToken(token);
  if (!verified) {
    res.status(401).json({ error: 'Invalid or expired admin session.' });
    return;
  }
  next();
}

function mapProductRow(row: Record<string, unknown>) {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    sku: row.sku,
    category_id: row.category_id,
    category_name: row.category_name,
    category_slug: row.category_slug,
    price: row.price,
    sale_price: row.sale_price,
    stock: row.stock,
    description: row.description,
    images: JSON.parse((row.images_json as string) || '[]'),
    sizes: JSON.parse((row.sizes_json as string) || '[]'),
    colors: JSON.parse((row.colors_json as string) || '[]'),
    tags: JSON.parse((row.tags_json as string) || '[]'),
    is_featured: Boolean(row.is_featured),
    is_new: Boolean(row.is_new),
    is_bestseller: Boolean(row.is_bestseller),
    is_published: Boolean(row.is_published),
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

function mapOrderRow(row: Record<string, unknown>) {
  return {
    ...row,
    items: JSON.parse((row.items_json as string) || '[]'),
  };
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function getSettingsFromDb() {
  const row = db.prepare('SELECT value_json FROM store_settings WHERE key = ?').get('main') as
    | { value_json: string }
    | undefined;
  return row ? JSON.parse(row.value_json) : {};
}

function getSiteContentFromDb() {
  const row = db.prepare('SELECT value_json FROM site_content WHERE key = ?').get('main') as
    | { value_json: string }
    | undefined;
  return row ? JSON.parse(row.value_json) : {};
}

const app = express();
app.use(express.json({ limit: '6mb' }));
app.use('/uploads', express.static(UPLOADS_DIR));
app.use('/products', express.static(path.resolve(PUBLIC_DIR, 'products')));

// --- Public Storefront APIs ---

app.get('/api/bootstrap', (_req, res) => {
  const settings = getSettingsFromDb();
  const content = getSiteContentFromDb();
  const categories = db
    .prepare(
      `SELECT c.*, (SELECT COUNT(*) FROM products p WHERE p.category_id = c.id AND p.is_published = 1) as product_count
       FROM categories c WHERE c.is_visible = 1 ORDER BY c.sort_order ASC, c.id ASC`
    )
    .all()
    .map((c: unknown) => {
      const cat = c as Record<string, unknown>;
      return { ...cat, is_visible: Boolean(cat.is_visible) };
    });

  res.json({ settings, content, categories });
});

app.get('/api/products', (req, res) => {
  const {
    q = '',
    category = '',
    minPrice = '',
    maxPrice = '',
    size = '',
    color = '',
    inStock = '',
    sort = 'newest',
    featured = '',
    isNew = '',
    bestseller = '',
    limit = '50',
    offset = '0',
  } = req.query as Record<string, string>;

  const where: string[] = ['p.is_published = 1', 'c.is_visible = 1'];
  const params: unknown[] = [];

  if (q.trim()) {
    const like = `%${q.trim()}%`;
    where.push('(p.name LIKE ? OR p.description LIKE ? OR p.sku LIKE ? OR p.tags_json LIKE ? OR c.name LIKE ?)');
    params.push(like, like, like, like, like);
  }
  if (category.trim()) {
    where.push('c.slug = ?');
    params.push(category.trim());
  }
  if (minPrice !== '' && !Number.isNaN(Number(minPrice))) {
    where.push('COALESCE(p.sale_price, p.price) >= ?');
    params.push(Number(minPrice));
  }
  if (maxPrice !== '' && !Number.isNaN(Number(maxPrice))) {
    where.push('COALESCE(p.sale_price, p.price) <= ?');
    params.push(Number(maxPrice));
  }
  if (size.trim()) {
    where.push('p.sizes_json LIKE ?');
    params.push(`%${size.trim()}%`);
  }
  if (color.trim()) {
    where.push('p.colors_json LIKE ?');
    params.push(`%${color.trim()}%`);
  }
  if (inStock === 'true') {
    where.push('p.stock > 0');
  }
  if (featured === 'true') {
    where.push('p.is_featured = 1');
  }
  if (isNew === 'true') {
    where.push('p.is_new = 1');
  }
  if (bestseller === 'true') {
    where.push('p.is_bestseller = 1');
  }

  let orderSql = 'p.created_at DESC, p.id DESC';
  if (sort === 'price_asc') orderSql = 'COALESCE(p.sale_price, p.price) ASC';
  else if (sort === 'price_desc') orderSql = 'COALESCE(p.sale_price, p.price) DESC';
  else if (sort === 'popular') orderSql = 'p.is_bestseller DESC, p.is_featured DESC, p.id DESC';

  const parsedLimit = Math.min(Math.max(Number(limit) || 24, 1), 100);
  const parsedOffset = Math.max(Number(offset) || 0, 0);

  const countSql = `SELECT COUNT(*) as total FROM products p JOIN categories c ON p.category_id = c.id WHERE ${where.join(' AND ')}`;
  const total = (db.prepare(countSql).get(...params) as { total: number }).total;

  const listSql = `
    SELECT p.*, c.name as category_name, c.slug as category_slug
    FROM products p
    JOIN categories c ON p.category_id = c.id
    WHERE ${where.join(' AND ')}
    ORDER BY ${orderSql}
    LIMIT ? OFFSET ?
  `;
  const rows = db.prepare(listSql).all(...params, parsedLimit, parsedOffset) as Record<string, unknown>[];
  res.json({ products: rows.map(mapProductRow), total });
});

app.get('/api/products/:slug', (req, res) => {
  const row = db
    .prepare(
      `SELECT p.*, c.name as category_name, c.slug as category_slug
       FROM products p
       JOIN categories c ON p.category_id = c.id
       WHERE p.slug = ? AND p.is_published = 1`
    )
    .get(req.params.slug) as Record<string, unknown> | undefined;

  if (!row) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }

  const product = mapProductRow(row);
  const reviews = db
    .prepare('SELECT * FROM product_reviews WHERE product_id = ? ORDER BY created_at DESC, id DESC')
    .all(product.id);
  const relatedRows = db
    .prepare(
      `SELECT p.*, c.name as category_name, c.slug as category_slug
       FROM products p
       JOIN categories c ON p.category_id = c.id
       WHERE p.category_id = ? AND p.id != ? AND p.is_published = 1
       ORDER BY p.is_featured DESC, p.id DESC LIMIT 4`
    )
    .all(product.category_id, product.id) as Record<string, unknown>[];

  res.json({ product, reviews, related: relatedRows.map(mapProductRow) });
});

const reviewSchema = z.object({
  reviewer_name: z.string().trim().min(2).max(80),
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().min(4).max(600),
});

app.post('/api/products/:slug/reviews', (req, res) => {
  const parsed = reviewSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please provide your name, rating (1-5), and a brief review.' });
    return;
  }
  const prod = db.prepare('SELECT id FROM products WHERE slug = ? AND is_published = 1').get(req.params.slug) as
    | { id: number }
    | undefined;
  if (!prod) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }
  const info = db
    .prepare('INSERT INTO product_reviews (product_id, reviewer_name, rating, comment) VALUES (?, ?, ?, ?)')
    .run(prod.id, parsed.data.reviewer_name, parsed.data.rating, parsed.data.comment);
  const created = db.prepare('SELECT * FROM product_reviews WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json({ review: created });
});

app.post('/api/coupons/validate', (req, res) => {
  const code = String(req.body?.code || '').trim().toUpperCase();
  const subtotal = Number(req.body?.subtotal || 0);
  if (!code) {
    res.status(400).json({ error: 'Enter a coupon code.' });
    return;
  }
  const coupon = db.prepare('SELECT * FROM coupons WHERE UPPER(code) = ? AND is_active = 1').get(code) as
    | { id: number; code: string; discount_type: 'percent' | 'fixed'; discount_value: number; min_order: number }
    | undefined;
  if (!coupon) {
    res.status(404).json({ error: 'Invalid or expired coupon code.' });
    return;
  }
  if (subtotal < coupon.min_order) {
    res.status(400).json({ error: `Minimum order of Rs. ${coupon.min_order.toLocaleString()} required for ${coupon.code}.` });
    return;
  }
  const discount =
    coupon.discount_type === 'percent'
      ? Math.round((subtotal * coupon.discount_value) / 100)
      : Math.min(coupon.discount_value, subtotal);
  res.json({ valid: true, code: coupon.code, discount });
});

const checkoutSchema = z.object({
  customer_name: z.string().trim().min(2).max(120),
  customer_phone: z.string().trim().min(7).max(30),
  customer_email: z.string().trim().email().or(z.literal('')).default(''),
  address: z.string().trim().min(5).max(300),
  city: z.string().trim().min(2).max(80),
  state: z.string().trim().max(80).default(''),
  postal_code: z.string().trim().max(20).default(''),
  country: z.string().trim().min(2).max(80).default('Pakistan'),
  notes: z.string().trim().max(500).default(''),
  payment_method: z.literal('cod').default('cod'),
  items: z
    .array(
      z.object({
        productId: z.number().int().positive(),
        quantity: z.number().int().min(1).max(99),
        selectedSize: z.string().max(60).optional(),
        selectedColor: z.string().max(60).optional(),
      })
    )
    .min(1),
});

app.post('/api/orders', (req, res) => {
  const parsed = checkoutSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please complete all required delivery details.' });
    return;
  }
  const data = parsed.data;
  const settings = getSettingsFromDb();

  const createOrderTx = db.transaction(() => {
    const verifiedItems: Array<{
      productId: number;
      slug: string;
      name: string;
      sku: string;
      image: string;
      price: number;
      quantity: number;
      selectedSize?: string;
      selectedColor?: string;
    }> = [];
    let subtotal = 0;

    for (const item of data.items) {
      const prod = db
        .prepare('SELECT id, name, slug, sku, price, sale_price, stock, images_json, is_published FROM products WHERE id = ?')
        .get(item.productId) as
        | {
            id: number;
            name: string;
            slug: string;
            sku: string;
            price: number;
            sale_price: number | null;
            stock: number;
            images_json: string;
            is_published: number;
          }
        | undefined;

      if (!prod || !prod.is_published) {
        throw new Error(`Product ID ${item.productId} is no longer available.`);
      }
      if (prod.stock < item.quantity) {
        throw new Error(`Only ${prod.stock} units left for ${prod.name}.`);
      }

      const unitPrice = prod.sale_price !== null ? prod.sale_price : prod.price;
      const images = JSON.parse(prod.images_json || '[]') as string[];
      verifiedItems.push({
        productId: prod.id,
        slug: prod.slug,
        name: prod.name,
        sku: prod.sku,
        image: images[0] || '',
        price: unitPrice,
        quantity: item.quantity,
        selectedSize: item.selectedSize,
        selectedColor: item.selectedColor,
      });
      subtotal += unitPrice * item.quantity;
    }

    const discountAmount = 0;
    const appliedCode: string | null = null;

    const freeThreshold = Number(settings.freeShippingThreshold ?? 3000);
    const baseShipping = Number(settings.shippingFee ?? 200);
    const shippingFee = subtotal >= freeThreshold ? 0 : baseShipping;
    const total = Math.max(0, subtotal + shippingFee);

    const orderNumber = `MRM-${Date.now().toString().slice(-6)}${Math.floor(10 + Math.random() * 89)}`;

    for (const item of verifiedItems) {
      db.prepare('UPDATE products SET stock = stock - ?, updated_at = datetime(\'now\') WHERE id = ?').run(
        item.quantity,
        item.productId
      );
    }

    const info = db
      .prepare(
        `INSERT INTO orders (
          order_number, customer_name, customer_phone, customer_email,
          address, city, state, postal_code, country, notes,
          payment_method, payment_status, order_status,
          subtotal, shipping_fee, discount_amount, coupon_code, total, items_json
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending', 'Order Received', ?, ?, ?, ?, ?, ?)`
      )
      .run(
        orderNumber,
        data.customer_name,
        data.customer_phone,
        data.customer_email,
        data.address,
        data.city,
        data.state,
        data.postal_code,
        data.country,
        data.notes,
        data.payment_method,
        subtotal,
        shippingFee,
        discountAmount,
        appliedCode,
        total,
        JSON.stringify(verifiedItems)
      );

    return db.prepare('SELECT * FROM orders WHERE id = ?').get(info.lastInsertRowid) as Record<string, unknown>;
  });

  try {
    const orderRow = createOrderTx();
    res.status(201).json({ order: mapOrderRow(orderRow) });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Unable to create order.' });
  }
});

app.get('/api/orders/confirmation/:orderNumber', (req, res) => {
  const row = db.prepare('SELECT * FROM orders WHERE order_number = ?').get(req.params.orderNumber) as
    | Record<string, unknown>
    | undefined;
  if (!row) {
    res.status(404).json({ error: 'Order not found.' });
    return;
  }
  res.json({ order: mapOrderRow(row) });
});

app.post('/api/orders/track', (req, res) => {
  const orderNumber = String(req.body?.orderNumber || '').trim().toUpperCase();
  const verification = String(req.body?.verification || '').trim().toLowerCase();

  if (!orderNumber || !verification) {
    res.status(400).json({ error: 'Enter both your Order Number and Phone Number or Email.' });
    return;
  }

  const row = db.prepare('SELECT * FROM orders WHERE UPPER(order_number) = ?').get(orderNumber) as
    | Record<string, unknown>
    | undefined;

  if (!row) {
    res.status(404).json({ error: 'No order found with that Order Number.' });
    return;
  }

  const normalizeDigits = (val: string) => val.replace(/\D/g, '');
  const phoneMatch =
    normalizeDigits(String(row.customer_phone || '')) === normalizeDigits(verification) &&
    normalizeDigits(verification).length >= 7;
  const emailMatch = String(row.customer_email || '').trim().toLowerCase() === verification && verification.includes('@');

  if (!phoneMatch && !emailMatch) {
    res.status(403).json({ error: 'Verification failed. Phone number or email does not match this order.' });
    return;
  }

  res.json({ order: mapOrderRow(row) });
});

const contactSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().or(z.literal('')).default(''),
  phone: z.string().trim().min(7).max(30),
  subject: z.string().trim().max(150).default('General Inquiry'),
  message: z.string().trim().min(5).max(1500),
});

app.post('/api/contact', (req, res) => {
  const parsed = contactSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please complete your name, phone number, and message.' });
    return;
  }
  db.prepare('INSERT INTO contact_messages (name, email, phone, subject, message) VALUES (?, ?, ?, ?, ?)').run(
    parsed.data.name,
    parsed.data.email,
    parsed.data.phone,
    parsed.data.subject,
    parsed.data.message
  );
  res.status(201).json({ success: true, message: 'Thank you. Your inquiry has been received.' });
});

app.post('/api/newsletter', (req, res) => {
  const parsed = z.object({ email: z.string().trim().email() }).safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please enter a valid email address.' });
    return;
  }
  db.prepare('INSERT OR IGNORE INTO newsletter_subscribers (email) VALUES (?)').run(parsed.data.email.toLowerCase());
  res.status(201).json({ success: true, message: 'Subscribed to M.R.M Store updates.' });
});

// --- Admin Authentication APIs ---

app.get('/api/admin/status', (_req, res) => {
  const envConfigured = Boolean(process.env.ADMIN_PASSWORD && process.env.ADMIN_PASSWORD.length > 0);
  const cred = db.prepare('SELECT is_default FROM admin_credentials WHERE id = 1').get() as
    | { is_default: number }
    | undefined;
  res.json({
    isDefaultPassword: !envConfigured && Boolean(cred?.is_default),
    envManaged: envConfigured,
  });
});

app.post('/api/admin/login', (req, res) => {
  const password = String(req.body?.password || '');
  if (!password) {
    res.status(400).json({ error: 'Password is required.' });
    return;
  }

  const envPassword = process.env.ADMIN_PASSWORD;
  let valid = false;
  let isDefaultPassword = false;

  if (envPassword && envPassword.length > 0) {
    const a = Buffer.from(password, 'utf8');
    const b = Buffer.from(envPassword, 'utf8');
    valid = a.length === b.length && crypto.timingSafeEqual(a, b);
  } else {
    const cred = db.prepare('SELECT password_hash, is_default FROM admin_credentials WHERE id = 1').get() as
      | { password_hash: string; is_default: number }
      | undefined;
    if (cred) {
      valid = verifyPasswordHash(password, cred.password_hash);
      isDefaultPassword = Boolean(cred.is_default);
    }
  }

  if (!valid) {
    res.status(401).json({ error: 'Incorrect admin password.' });
    return;
  }

  const token = signAdminToken();
  res.json({ token, isDefaultPassword });
});

app.get('/api/admin/session', requireAdmin, (_req, res) => {
  const envConfigured = Boolean(process.env.ADMIN_PASSWORD && process.env.ADMIN_PASSWORD.length > 0);
  const cred = db.prepare('SELECT is_default FROM admin_credentials WHERE id = 1').get() as
    | { is_default: number }
    | undefined;
  res.json({ authenticated: true, isDefaultPassword: !envConfigured && Boolean(cred?.is_default) });
});

app.post('/api/admin/change-password', requireAdmin, (req, res) => {
  const currentPassword = String(req.body?.currentPassword || '');
  const newPassword = String(req.body?.newPassword || '');

  if (process.env.ADMIN_PASSWORD && process.env.ADMIN_PASSWORD.length > 0) {
    res.status(400).json({ error: 'Admin password is managed via environment secrets.' });
    return;
  }
  if (newPassword.length < 6) {
    res.status(400).json({ error: 'New password must be at least 6 characters.' });
    return;
  }

  const cred = db.prepare('SELECT password_hash FROM admin_credentials WHERE id = 1').get() as
    | { password_hash: string }
    | undefined;
  if (!cred || !verifyPasswordHash(currentPassword, cred.password_hash)) {
    res.status(401).json({ error: 'Current password is incorrect.' });
    return;
  }

  const newHash = hashPassword(newPassword);
  db.prepare('UPDATE admin_credentials SET password_hash = ?, is_default = 0, updated_at = datetime(\'now\') WHERE id = 1').run(
    newHash
  );
  res.json({ success: true, isDefaultPassword: false });
});

// --- Protected Admin APIs ---

app.get('/api/admin/overview', requireAdmin, (_req, res) => {
  const settings = getSettingsFromDb();
  const lowThreshold = Number(settings.lowStockThreshold ?? 8);

  const orderStats = db
    .prepare(
      `SELECT
         COUNT(*) as totalOrders,
         COALESCE(SUM(CASE WHEN order_status != 'Cancelled' THEN total ELSE 0 END), 0) as totalSales,
         COALESCE(SUM(CASE WHEN order_status IN ('Order Received', 'Confirmed', 'Processing', 'Shipped', 'Out for Delivery') THEN 1 ELSE 0 END), 0) as pendingOrders,
         COALESCE(SUM(CASE WHEN order_status = 'Delivered' THEN 1 ELSE 0 END), 0) as completedOrders
       FROM orders`
    )
    .get() as Record<string, number>;

  const totalProducts = (db.prepare('SELECT COUNT(*) as cnt FROM products').get() as { cnt: number }).cnt;
  const totalCustomers = (
    db.prepare('SELECT COUNT(DISTINCT customer_phone) as cnt FROM orders').get() as { cnt: number }
  ).cnt;
  const lowStockProducts = (
    db
      .prepare(
        `SELECT p.*, c.name as category_name, c.slug as category_slug
         FROM products p JOIN categories c ON p.category_id = c.id
         WHERE p.stock <= ? ORDER BY p.stock ASC LIMIT 12`
      )
      .all(lowThreshold) as Record<string, unknown>[]
  ).map(mapProductRow);

  const recentOrders = (
    db.prepare('SELECT * FROM orders ORDER BY created_at DESC, id DESC LIMIT 8').all() as Record<string, unknown>[]
  ).map(mapOrderRow);

  const categoryDistribution = db
    .prepare(
      `SELECT c.name, COUNT(p.id) as productCount, COALESCE(SUM(p.stock), 0) as totalStock
       FROM categories c LEFT JOIN products p ON p.category_id = c.id
       GROUP BY c.id ORDER BY c.sort_order ASC`
    )
    .all();

  res.json({
    metrics: {
      ...orderStats,
      totalProducts,
      totalCustomers,
      lowStockCount: lowStockProducts.length,
    },
    lowStockProducts,
    recentOrders,
    categoryDistribution,
  });
});

// Upload image safely to public/uploads
const uploadSchema = z.object({
  dataUrl: z.string().min(20),
});

app.post('/api/admin/upload', requireAdmin, (req, res) => {
  const parsed = uploadSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid upload payload.' });
    return;
  }
  const match = parsed.data.dataUrl.match(/^data:(image\/(?:png|jpeg|jpg|webp));base64,([A-Za-z0-9+/=]+)$/);
  if (!match) {
    res.status(400).json({ error: 'Only PNG, JPEG, or WEBP images are supported.' });
    return;
  }
  const mime = match[1];
  const buffer = Buffer.from(match[2], 'base64');
  if (buffer.byteLength > 3 * 1024 * 1024) {
    res.status(400).json({ error: 'Image must be 3MB or smaller.' });
    return;
  }
  const ext = mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : 'jpg';
  const filename = `${crypto.randomUUID()}.${ext}`;
  const resolved = path.resolve(UPLOADS_DIR, filename);
  if (!resolved.startsWith(UPLOADS_DIR + path.sep)) {
    res.status(400).json({ error: 'Invalid file path.' });
    return;
  }
  fs.writeFileSync(resolved, buffer);
  res.status(201).json({ url: `/uploads/${filename}` });
});

// Admin Products CRUD
app.get('/api/admin/products', requireAdmin, (_req, res) => {
  const rows = db
    .prepare(
      `SELECT p.*, c.name as category_name, c.slug as category_slug
       FROM products p LEFT JOIN categories c ON p.category_id = c.id
       ORDER BY p.id DESC`
    )
    .all() as Record<string, unknown>[];
  res.json({ products: rows.map(mapProductRow) });
});

const productBodySchema = z.object({
  name: z.string().trim().min(2).max(160),
  slug: z.string().trim().max(180).optional(),
  sku: z.string().trim().min(2).max(60),
  category_id: z.number().int().positive(),
  price: z.number().min(0),
  sale_price: z.number().min(0).nullable().optional(),
  stock: z.number().int().min(0),
  description: z.string().trim().max(3000).default(''),
  images: z.array(z.string().trim()).default([]),
  sizes: z.array(z.string().trim()).default([]),
  colors: z.array(z.string().trim()).default([]),
  tags: z.array(z.string().trim()).default([]),
  is_featured: z.boolean().default(false),
  is_new: z.boolean().default(false),
  is_bestseller: z.boolean().default(false),
  is_published: z.boolean().default(true),
});

app.post('/api/admin/products', requireAdmin, (req, res) => {
  const parsed = productBodySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid product fields. Check name, SKU, category, price, and stock.' });
    return;
  }
  const d = parsed.data;
  const baseSlug = slugify(d.slug || d.name) || `product-${Date.now()}`;
  let uniqueSlug = baseSlug;
  if (db.prepare('SELECT id FROM products WHERE slug = ?').get(uniqueSlug)) {
    uniqueSlug = `${baseSlug}-${Date.now().toString().slice(-4)}`;
  }

  try {
    const info = db
      .prepare(
        `INSERT INTO products (
          name, slug, sku, category_id, price, sale_price, stock, description,
          images_json, sizes_json, colors_json, tags_json,
          is_featured, is_new, is_bestseller, is_published
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        d.name,
        uniqueSlug,
        d.sku,
        d.category_id,
        d.price,
        d.sale_price ?? null,
        d.stock,
        d.description,
        JSON.stringify(d.images),
        JSON.stringify(d.sizes),
        JSON.stringify(d.colors),
        JSON.stringify(d.tags),
        d.is_featured ? 1 : 0,
        d.is_new ? 1 : 0,
        d.is_bestseller ? 1 : 0,
        d.is_published ? 1 : 0
      );
    const created = db
      .prepare(
        `SELECT p.*, c.name as category_name, c.slug as category_slug
         FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE p.id = ?`
      )
      .get(info.lastInsertRowid) as Record<string, unknown>;
    res.status(201).json({ product: mapProductRow(created) });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'SKU or slug already exists.' });
  }
});

app.put('/api/admin/products/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const parsed = productBodySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid product data.' });
    return;
  }
  const d = parsed.data;
  const nextSlug = slugify(d.slug || d.name) || `product-${id}`;
  try {
    db.prepare(
      `UPDATE products SET
        name = ?, slug = ?, sku = ?, category_id = ?, price = ?, sale_price = ?, stock = ?,
        description = ?, images_json = ?, sizes_json = ?, colors_json = ?, tags_json = ?,
        is_featured = ?, is_new = ?, is_bestseller = ?, is_published = ?, updated_at = datetime('now')
       WHERE id = ?`
    ).run(
      d.name,
      nextSlug,
      d.sku,
      d.category_id,
      d.price,
      d.sale_price ?? null,
      d.stock,
      d.description,
      JSON.stringify(d.images),
      JSON.stringify(d.sizes),
      JSON.stringify(d.colors),
      JSON.stringify(d.tags),
      d.is_featured ? 1 : 0,
      d.is_new ? 1 : 0,
      d.is_bestseller ? 1 : 0,
      d.is_published ? 1 : 0,
      id
    );
    const updated = db
      .prepare(
        `SELECT p.*, c.name as category_name, c.slug as category_slug
         FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE p.id = ?`
      )
      .get(id) as Record<string, unknown> | undefined;
    if (!updated) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    res.json({ product: mapProductRow(updated) });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Unable to update product.' });
  }
});

app.post('/api/admin/products/:id/duplicate', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const orig = db.prepare('SELECT * FROM products WHERE id = ?').get(id) as Record<string, unknown> | undefined;
  if (!orig) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }
  const suffix = Date.now().toString().slice(-4);
  const info = db
    .prepare(
      `INSERT INTO products (
        name, slug, sku, category_id, price, sale_price, stock, description,
        images_json, sizes_json, colors_json, tags_json,
        is_featured, is_new, is_bestseller, is_published
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)`
    )
    .run(
      `${orig.name} (Copy)`,
      `${orig.slug}-copy-${suffix}`,
      `${orig.sku}-${suffix}`,
      orig.category_id,
      orig.price,
      orig.sale_price,
      orig.stock,
      orig.description,
      orig.images_json,
      orig.sizes_json,
      orig.colors_json,
      orig.tags_json,
      orig.is_featured,
      orig.is_new,
      orig.is_bestseller
    );
  const created = db
    .prepare(
      `SELECT p.*, c.name as category_name, c.slug as category_slug
       FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE p.id = ?`
    )
    .get(info.lastInsertRowid) as Record<string, unknown>;
  res.status(201).json({ product: mapProductRow(created) });
});

app.post('/api/admin/products/bulk', requireAdmin, (req, res) => {
  const ids = Array.isArray(req.body?.ids) ? req.body.ids.map(Number).filter((n: number) => n > 0) : [];
  const action = String(req.body?.action || '');
  if (ids.length === 0) {
    res.status(400).json({ error: 'Select at least one product.' });
    return;
  }
  const placeholders = ids.map(() => '?').join(',');
  if (action === 'publish') {
    db.prepare(`UPDATE products SET is_published = 1 WHERE id IN (${placeholders})`).run(...ids);
  } else if (action === 'unpublish') {
    db.prepare(`UPDATE products SET is_published = 0 WHERE id IN (${placeholders})`).run(...ids);
  } else if (action === 'delete') {
    db.prepare(`DELETE FROM products WHERE id IN (${placeholders})`).run(...ids);
  } else {
    res.status(400).json({ error: 'Invalid bulk action.' });
    return;
  }
  res.json({ success: true });
});

app.delete('/api/admin/products/:id', requireAdmin, (req, res) => {
  const info = db.prepare('DELETE FROM products WHERE id = ?').run(Number(req.params.id));
  if (info.changes === 0) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }
  res.json({ success: true });
});

// Admin Categories CRUD
app.get('/api/admin/categories', requireAdmin, (_req, res) => {
  const rows = db
    .prepare(
      `SELECT c.*, (SELECT COUNT(*) FROM products p WHERE p.category_id = c.id) as product_count
       FROM categories c ORDER BY c.sort_order ASC, c.id ASC`
    )
    .all()
    .map((c: unknown) => {
      const cat = c as Record<string, unknown>;
      return { ...cat, is_visible: Boolean(cat.is_visible) };
    });
  res.json({ categories: rows });
});

const categorySchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: z.string().trim().max(100).optional(),
  description: z.string().trim().max(500).default(''),
  image: z.string().trim().default(''),
  sort_order: z.number().int().default(0),
  is_visible: z.boolean().default(true),
});

app.post('/api/admin/categories', requireAdmin, (req, res) => {
  const parsed = categorySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid category fields.' });
    return;
  }
  const d = parsed.data;
  const slug = slugify(d.slug || d.name) || `category-${Date.now()}`;
  try {
    const info = db
      .prepare('INSERT INTO categories (name, slug, description, image, sort_order, is_visible) VALUES (?, ?, ?, ?, ?, ?)')
      .run(d.name, slug, d.description, d.image, d.sort_order, d.is_visible ? 1 : 0);
    const created = db.prepare('SELECT * FROM categories WHERE id = ?').get(info.lastInsertRowid) as Record<string, unknown>;
    res.status(201).json({ category: { ...created, is_visible: Boolean(created.is_visible) } });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Category slug already exists.' });
  }
});

app.put('/api/admin/categories/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const parsed = categorySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid category fields.' });
    return;
  }
  const d = parsed.data;
  const slug = slugify(d.slug || d.name) || `category-${id}`;
  db.prepare(
    'UPDATE categories SET name = ?, slug = ?, description = ?, image = ?, sort_order = ?, is_visible = ? WHERE id = ?'
  ).run(d.name, slug, d.description, d.image, d.sort_order, d.is_visible ? 1 : 0, id);
  const updated = db.prepare('SELECT * FROM categories WHERE id = ?').get(id) as Record<string, unknown> | undefined;
  if (!updated) {
    res.status(404).json({ error: 'Category not found.' });
    return;
  }
  res.json({ category: { ...updated, is_visible: Boolean(updated.is_visible) } });
});

app.delete('/api/admin/categories/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const count = (db.prepare('SELECT COUNT(*) as cnt FROM products WHERE category_id = ?').get(id) as { cnt: number }).cnt;
  if (count > 0) {
    res.status(400).json({ error: 'Cannot delete a category that still contains products. Reassign or remove them first.' });
    return;
  }
  db.prepare('DELETE FROM categories WHERE id = ?').run(id);
  res.json({ success: true });
});

// Admin Orders Management & Export
app.get('/api/admin/orders', requireAdmin, (req, res) => {
  const q = String(req.query.q || '').trim();
  const status = String(req.query.status || '').trim();
  const where: string[] = ['1=1'];
  const params: unknown[] = [];

  if (q) {
    const like = `%${q}%`;
    where.push('(order_number LIKE ? OR customer_name LIKE ? OR customer_phone LIKE ? OR customer_email LIKE ?)');
    params.push(like, like, like, like);
  }
  if (status && status !== 'All') {
    where.push('order_status = ?');
    params.push(status);
  }

  const rows = db
    .prepare(`SELECT * FROM orders WHERE ${where.join(' AND ')} ORDER BY created_at DESC, id DESC`)
    .all(...params) as Record<string, unknown>[];
  res.json({ orders: rows.map(mapOrderRow) });
});

const orderUpdateSchema = z.object({
  order_status: z.enum([
    'Order Received',
    'Confirmed',
    'Processing',
    'Shipped',
    'Out for Delivery',
    'Delivered',
    'Cancelled',
  ]),
  payment_status: z.enum(['Pending', 'Paid', 'Failed', 'Refunded']),
  shipping_tracking: z.string().trim().max(120).default(''),
  internal_notes: z.string().trim().max(1000).default(''),
});

app.patch('/api/admin/orders/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const parsed = orderUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid order update payload.' });
    return;
  }
  const d = parsed.data;
  db.prepare(
    `UPDATE orders SET order_status = ?, payment_status = ?, shipping_tracking = ?, internal_notes = ?, updated_at = datetime('now') WHERE id = ?`
  ).run(d.order_status, d.payment_status, d.shipping_tracking, d.internal_notes, id);
  const updated = db.prepare('SELECT * FROM orders WHERE id = ?').get(id) as Record<string, unknown> | undefined;
  if (!updated) {
    res.status(404).json({ error: 'Order not found.' });
    return;
  }
  res.json({ order: mapOrderRow(updated) });
});

app.get('/api/admin/orders/export/csv', requireAdmin, (_req, res) => {
  const rows = db.prepare('SELECT * FROM orders ORDER BY created_at DESC').all() as Record<string, unknown>[];
  const escapeCsv = (val: unknown) => `"${String(val ?? '').replace(/"/g, '""')}"`;
  const headers = [
    'Order Number',
    'Date',
    'Customer Name',
    'Phone',
    'Email',
    'City',
    'Address',
    'Payment Method',
    'Payment Status',
    'Order Status',
    'Subtotal',
    'Shipping',
    'Discount',
    'Total',
  ];
  const lines = [
    headers.join(','),
    ...rows.map((r) =>
      [
        r.order_number,
        r.created_at,
        r.customer_name,
        r.customer_phone,
        r.customer_email,
        r.city,
        r.address,
        r.payment_method,
        r.payment_status,
        r.order_status,
        r.subtotal,
        r.shipping_fee,
        r.discount_amount,
        r.total,
      ]
        .map(escapeCsv)
        .join(',')
    ),
  ];
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="mrm-store-orders.csv"');
  res.send(lines.join('\n'));
});

// Admin Customers
app.get('/api/admin/customers', requireAdmin, (_req, res) => {
  const orders = db.prepare('SELECT * FROM orders ORDER BY created_at DESC').all() as Record<string, unknown>[];
  const map = new Map<
    string,
    {
      phone: string;
      name: string;
      email: string;
      city: string;
      address: string;
      orderCount: number;
      totalSpent: number;
      lastOrderAt: string;
      orders: ReturnType<typeof mapOrderRow>[];
    }
  >();

  for (const row of orders) {
    const phone = String(row.customer_phone);
    const existing = map.get(phone);
    const mapped = mapOrderRow(row);
    const spend = row.order_status !== 'Cancelled' ? Number(row.total) : 0;
    if (!existing) {
      map.set(phone, {
        phone,
        name: String(row.customer_name),
        email: String(row.customer_email || ''),
        city: String(row.city || ''),
        address: String(row.address || ''),
        orderCount: 1,
        totalSpent: spend,
        lastOrderAt: String(row.created_at),
        orders: [mapped],
      });
    } else {
      existing.orderCount += 1;
      existing.totalSpent += spend;
      existing.orders.push(mapped);
    }
  }
  res.json({ customers: Array.from(map.values()) });
});

// Admin Content, Settings, Coupons & Contact Messages
app.put('/api/admin/content', requireAdmin, (req, res) => {
  db.prepare('INSERT OR REPLACE INTO site_content (key, value_json) VALUES (?, ?)').run(
    'main',
    JSON.stringify(req.body)
  );
  res.json({ content: getSiteContentFromDb() });
});

app.put('/api/admin/settings', requireAdmin, (req, res) => {
  db.prepare('INSERT OR REPLACE INTO store_settings (key, value_json) VALUES (?, ?)').run(
    'main',
    JSON.stringify(req.body)
  );
  res.json({ settings: getSettingsFromDb() });
});

app.get('/api/admin/coupons', requireAdmin, (_req, res) => {
  const coupons = db.prepare('SELECT * FROM coupons ORDER BY id DESC').all().map((c: unknown) => {
    const row = c as Record<string, unknown>;
    return { ...row, is_active: Boolean(row.is_active) };
  });
  res.json({ coupons });
});

app.post('/api/admin/coupons', requireAdmin, (req, res) => {
  const code = String(req.body?.code || '').trim().toUpperCase();
  const discount_type = req.body?.discount_type === 'fixed' ? 'fixed' : 'percent';
  const discount_value = Number(req.body?.discount_value || 0);
  const min_order = Number(req.body?.min_order || 0);
  if (!code || discount_value <= 0) {
    res.status(400).json({ error: 'Valid coupon code and discount value required.' });
    return;
  }
  try {
    const info = db
      .prepare('INSERT INTO coupons (code, discount_type, discount_value, min_order, is_active) VALUES (?, ?, ?, ?, 1)')
      .run(code, discount_type, discount_value, min_order);
    const created = db.prepare('SELECT * FROM coupons WHERE id = ?').get(info.lastInsertRowid) as Record<string, unknown>;
    res.status(201).json({ coupon: { ...created, is_active: Boolean(created.is_active) } });
  } catch {
    res.status(400).json({ error: 'Coupon code already exists.' });
  }
});

app.delete('/api/admin/coupons/:id', requireAdmin, (req, res) => {
  db.prepare('DELETE FROM coupons WHERE id = ?').run(Number(req.params.id));
  res.json({ success: true });
});

app.get('/api/admin/messages', requireAdmin, (_req, res) => {
  const messages = db.prepare('SELECT * FROM contact_messages ORDER BY created_at DESC, id DESC').all();
  res.json({ messages });
});

app.get('/api/admin/newsletter', requireAdmin, (_req, res) => {
  const subscribers = db.prepare('SELECT * FROM newsletter_subscribers ORDER BY created_at DESC, id DESC').all();
  res.json({ subscribers });
});

app.patch('/api/admin/messages/:id', requireAdmin, (req, res) => {
  const status = req.body?.status === 'resolved' ? 'resolved' : 'unread';
  db.prepare('UPDATE contact_messages SET status = ? WHERE id = ?').run(status, Number(req.params.id));
  res.json({ success: true });
});

// --- Frontend Serving (Vite Dev Middleware or Production Static Dist) ---

async function startServer() {
  if (!IS_PROD) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`M.R.M Store server listening on http://localhost:${PORT}`);
  });
}

startServer();
