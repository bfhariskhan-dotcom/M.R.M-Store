import Database from 'better-sqlite3';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

const DATA_DIR = path.resolve(process.cwd(), 'data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

export const DB_PATH = path.join(DATA_DIR, 'mrmstore.db');
export const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

export function hashPassword(password: string, existingSalt?: string): string {
  const salt = existingSalt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPasswordHash(password: string, stored: string): boolean {
  const parts = stored.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

export function initDatabase(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      description TEXT NOT NULL DEFAULT '',
      image TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_visible INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      sku TEXT NOT NULL UNIQUE,
      category_id INTEGER NOT NULL,
      price REAL NOT NULL,
      sale_price REAL,
      stock INTEGER NOT NULL DEFAULT 0,
      description TEXT NOT NULL DEFAULT '',
      images_json TEXT NOT NULL DEFAULT '[]',
      sizes_json TEXT NOT NULL DEFAULT '[]',
      colors_json TEXT NOT NULL DEFAULT '[]',
      tags_json TEXT NOT NULL DEFAULT '[]',
      is_featured INTEGER NOT NULL DEFAULT 0,
      is_new INTEGER NOT NULL DEFAULT 0,
      is_bestseller INTEGER NOT NULL DEFAULT 0,
      is_published INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT
    );

    CREATE TABLE IF NOT EXISTS product_reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL,
      reviewer_name TEXT NOT NULL,
      rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
      comment TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_number TEXT NOT NULL UNIQUE,
      customer_name TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      customer_email TEXT NOT NULL DEFAULT '',
      address TEXT NOT NULL,
      city TEXT NOT NULL,
      state TEXT NOT NULL DEFAULT '',
      postal_code TEXT NOT NULL DEFAULT '',
      country TEXT NOT NULL DEFAULT 'Pakistan',
      notes TEXT NOT NULL DEFAULT '',
      payment_method TEXT NOT NULL,
      payment_status TEXT NOT NULL DEFAULT 'Pending',
      order_status TEXT NOT NULL DEFAULT 'Order Received',
      subtotal REAL NOT NULL,
      shipping_fee REAL NOT NULL DEFAULT 0,
      discount_amount REAL NOT NULL DEFAULT 0,
      coupon_code TEXT,
      total REAL NOT NULL,
      items_json TEXT NOT NULL,
      internal_notes TEXT NOT NULL DEFAULT '',
      shipping_tracking TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS coupons (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT NOT NULL UNIQUE,
      discount_type TEXT NOT NULL CHECK (discount_type IN ('percent', 'fixed')),
      discount_value REAL NOT NULL,
      min_order REAL NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS contact_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL DEFAULT '',
      phone TEXT NOT NULL,
      subject TEXT NOT NULL DEFAULT '',
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'unread',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS newsletter_subscribers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS site_content (
      key TEXT PRIMARY KEY,
      value_json TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS store_settings (
      key TEXT PRIMARY KEY,
      value_json TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS admin_credentials (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      password_hash TEXT NOT NULL,
      is_default INTEGER NOT NULL DEFAULT 1,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // Seed admin credentials with temporary default 0000 if not present
  const existingAdmin = db.prepare('SELECT id FROM admin_credentials WHERE id = 1').get();
  if (!existingAdmin) {
    db.prepare(
      'INSERT INTO admin_credentials (id, password_hash, is_default) VALUES (1, ?, 1)'
    ).run(hashPassword('0000'));
  }

  // Seed categories if empty
  const catCount = (db.prepare('SELECT COUNT(*) as cnt FROM categories').get() as { cnt: number }).cnt;
  if (catCount === 0) {
    const insertCat = db.prepare(
      'INSERT INTO categories (name, slug, description, image, sort_order, is_visible) VALUES (?, ?, ?, ?, ?, 1)'
    );
    insertCat.run(
      'Stationery',
      'stationery',
      'Fountain pens, linen-bound notebooks, architectural compasses, and everyday school and office instruments.',
      '/src/assets/images/hero_stationery_studio_1796108225377.jpg',
      1
    );
    insertCat.run(
      'Sports',
      'sports',
      'Match-grade cricket willow bats, stitched leather balls, FIFA-spec footballs, and carbon badminton rackets.',
      '/src/assets/images/hero_sports_athletic_1796108227299.jpg',
      2
    );
    insertCat.run(
      'Toys',
      'toys',
      'Tactile wooden building blocks, classic die-cast cars, brain-teaser cubes, and creative playsets for young minds.',
      '/src/assets/images/cat_toys_wooden_1796108228467.jpg',
      3
    );
    insertCat.run(
      'Cosmetics',
      'cosmetics',
      'Botanical vitamin C serums, velvet matte lip tints, sculpted compact powders, and soft kabuki brushes.',
      '/src/assets/images/hero_cosmetics_beauty_1796108227329.jpg',
      4
    );
  }

  // Seed products if empty
  const prodCount = (db.prepare('SELECT COUNT(*) as cnt FROM products').get() as { cnt: number }).cnt;
  if (prodCount === 0) {
    const cats = db.prepare('SELECT id, slug FROM categories').all() as { id: number; slug: string }[];
    const catMap = Object.fromEntries(cats.map((c) => [c.slug, c.id]));

    const insertProd = db.prepare(`
      INSERT INTO products (
        name, slug, sku, category_id, price, sale_price, stock, description,
        images_json, sizes_json, colors_json, tags_json,
        is_featured, is_new, is_bestseller, is_published
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
    `);

    const seedProducts = [
      // Stationery (4)
      {
        name: 'Linen Hardcover A5 Notebook & Brass Pen Set',
        slug: 'linen-hardcover-notebook-brass-pen-set',
        sku: 'MRM-ST-101',
        cat: 'stationery',
        price: 1850,
        sale_price: 1590,
        stock: 32,
        desc: '120gsm ivory fountain-friendly paper bound in woven linen cloth, paired with a balanced solid brass rollerball pen.',
        images: [
          '/src/assets/images/prod_stationery_notebook_1796108228194.jpg',
          '/src/assets/images/hero_stationery_studio_1796108225377.jpg',
        ],
        sizes: ['A5 Ruled', 'A5 Dotted'],
        colors: ['Terracotta', 'Charcoal'],
        tags: ['notebook', 'pen', 'gift set', 'office'],
        featured: 1,
        isNew: 1,
        bestseller: 1,
      },
      {
        name: 'Writer Matte Fountain Pen Trio',
        slug: 'writer-matte-fountain-pen-trio',
        sku: 'MRM-ST-102',
        cat: 'stationery',
        price: 2400,
        sale_price: null,
        stock: 18,
        desc: 'Fine iridium-tipped nibs in anodized matte barrels with smooth ink flow for students, calligraphers, and daily journaling.',
        images: [
          '/src/assets/images/hero_stationery_studio_1796108225377.jpg',
          '/products/stationery-pens.svg',
        ],
        sizes: ['0.5mm Fine', '0.7mm Medium'],
        colors: ['Forest Green', 'Navy Blue', 'Slate Black'],
        tags: ['fountain pen', 'calligraphy', 'school'],
        featured: 1,
        isNew: 0,
        bestseller: 1,
      },
      {
        name: 'Pastel Highlighter 4-Shade Desk Pack',
        slug: 'pastel-highlighter-desk-pack',
        sku: 'MRM-ST-103',
        cat: 'stationery',
        price: 680,
        sale_price: 550,
        stock: 64,
        desc: 'Quick-drying chisel-tip highlighters in muted rose, sage, sky, and butter tones that never bleed through textbook pages.',
        images: ['/products/stationery-highlighters.svg', '/src/assets/images/hero_stationery_studio_1796108225377.jpg'],
        sizes: ['Pack of 4'],
        colors: ['Muted Pastel'],
        tags: ['highlighters', 'study', 'college'],
        featured: 0,
        isNew: 1,
        bestseller: 0,
      },
      {
        name: 'Precision Brass Geometry & Drafting Kit',
        slug: 'precision-brass-geometry-drafting-kit',
        sku: 'MRM-ST-104',
        cat: 'stationery',
        price: 1450,
        sale_price: null,
        stock: 25,
        desc: 'Heavy-duty compass, divider, 15cm steel ruler, and protractor housed in a slim protective case for college technical drawing.',
        images: ['/products/stationery-geometry.svg', '/src/assets/images/hero_stationery_studio_1796108225377.jpg'],
        sizes: ['8-Piece Kit'],
        colors: ['Brushed Brass'],
        tags: ['geometry', 'drafting', 'engineering'],
        featured: 0,
        isNew: 0,
        bestseller: 0,
      },

      // Sports (4)
      {
        name: 'Kashmir Willow Club Cricket Bat',
        slug: 'kashmir-willow-club-cricket-bat',
        sku: 'MRM-SP-201',
        cat: 'sports',
        price: 6800,
        sale_price: 5950,
        stock: 14,
        desc: 'Hand-pressed Grade A Kashmir willow with thick sweet-spot edges, Singapore cane handle, and anti-scuff toe guard.',
        images: [
          '/src/assets/images/hero_sports_athletic_1796108227299.jpg',
          '/products/sports-cricket-bat.svg',
        ],
        sizes: ['Short Handle', 'Size 6'],
        colors: ['Natural Willow'],
        tags: ['cricket', 'bat', 'club', 'tape ball'],
        featured: 1,
        isNew: 0,
        bestseller: 1,
      },
      {
        name: 'Hand-Stitched Match Leather Cricket Ball',
        slug: 'hand-stitched-leather-cricket-ball',
        sku: 'MRM-SP-202',
        cat: 'sports',
        price: 1650,
        sale_price: null,
        stock: 40,
        desc: 'Four-piece alum-tanned red hide with prominent waxed linen seam built to hold swing and shine through 50 overs.',
        images: ['/products/sports-cricket-ball.svg', '/src/assets/images/hero_sports_athletic_1796108227299.jpg'],
        sizes: ['Senior 156g'],
        colors: ['Crimson Red'],
        tags: ['cricket ball', 'hard ball', 'match'],
        featured: 0,
        isNew: 1,
        bestseller: 1,
      },
      {
        name: 'Pro Match Thermal-Bonded Football',
        slug: 'pro-match-thermal-bonded-football',
        sku: 'MRM-SP-203',
        cat: 'sports',
        price: 3450,
        sale_price: 2990,
        stock: 22,
        desc: 'Textured PU outer shell with butyl bladder for low water absorption and consistent flight on grass or turf.',
        images: ['/products/sports-football.svg', '/src/assets/images/hero_sports_athletic_1796108227299.jpg'],
        sizes: ['Size 5', 'Size 4'],
        colors: ['Chalk & Gold'],
        tags: ['football', 'soccer', 'match'],
        featured: 1,
        isNew: 0,
        bestseller: 0,
      },
      {
        name: 'Carbon Graphite Badminton Racket Pair',
        slug: 'carbon-graphite-badminton-racket-pair',
        sku: 'MRM-SP-204',
        cat: 'sports',
        price: 4200,
        sale_price: null,
        stock: 16,
        desc: 'Lightweight isometric frame strung at 24 lbs with cushioned grip and full-length zip carry cover for two players.',
        images: ['/products/sports-racket.svg', '/src/assets/images/hero_sports_athletic_1796108227299.jpg'],
        sizes: ['Standard 4U'],
        colors: ['Cobalt & Black'],
        tags: ['badminton', 'racket', 'indoor'],
        featured: 0,
        isNew: 1,
        bestseller: 0,
      },

      // Toys (4)
      {
        name: 'Architect Hardwood 42-Piece Building Blocks',
        slug: 'architect-hardwood-building-blocks',
        sku: 'MRM-TY-301',
        cat: 'toys',
        price: 2950,
        sale_price: 2550,
        stock: 20,
        desc: 'Smoothly sanded beech and walnut geometric pillars, arches, and gables sealed with child-safe beeswax finish.',
        images: [
          '/src/assets/images/cat_toys_wooden_1796108228467.jpg',
          '/products/toys-blocks.svg',
        ],
        sizes: ['42-Piece Set'],
        colors: ['Natural Hardwood'],
        tags: ['wooden toys', 'montessori', 'blocks', 'kids'],
        featured: 1,
        isNew: 1,
        bestseller: 1,
      },
      {
        name: 'Classic Vintage 34 Die-Cast Racer',
        slug: 'classic-vintage-diecast-racer',
        sku: 'MRM-TY-302',
        cat: 'toys',
        price: 1350,
        sale_price: null,
        stock: 35,
        desc: '1:32 scale heavy metal body with opening doors, rubber tread tires, and pullback spring axle.',
        images: ['/products/toys-car.svg', '/src/assets/images/cat_toys_wooden_1796108228467.jpg'],
        sizes: ['1:32 Scale'],
        colors: ['Racing Red', 'Cobalt Blue'],
        tags: ['die-cast', 'toy car', 'collectible'],
        featured: 1,
        isNew: 0,
        bestseller: 1,
      },
      {
        name: 'Interlocking Burr Logic Puzzle Cube',
        slug: 'interlocking-burr-logic-puzzle-cube',
        sku: 'MRM-TY-303',
        cat: 'toys',
        price: 980,
        sale_price: null,
        stock: 28,
        desc: 'Twelve precision-cut timber pieces that assemble into a solid 3D cube, designed to sharpen spatial reasoning.',
        images: ['/products/toys-puzzle.svg', '/src/assets/images/cat_toys_wooden_1796108228467.jpg'],
        sizes: ['Standard'],
        colors: ['Two-Tone Timber'],
        tags: ['puzzle', 'brain teaser', 'educational'],
        featured: 0,
        isNew: 0,
        bestseller: 0,
      },
      {
        name: 'Junior All-Terrain RC Stunt Buggy',
        slug: 'junior-all-terrain-rc-buggy',
        sku: 'MRM-TY-304',
        cat: 'toys',
        price: 4600,
        sale_price: 3990,
        stock: 11,
        desc: '2.4GHz anti-interference remote buggy with independent suspension, rechargeable battery pack, and USB charger.',
        images: ['/products/toys-rc.svg', '/src/assets/images/cat_toys_wooden_1796108228467.jpg'],
        sizes: ['1:18 Scale'],
        colors: ['Vermilion & Slate'],
        tags: ['remote control', 'rc car', 'gift'],
        featured: 0,
        isNew: 1,
        bestseller: 0,
      },

      // Cosmetics (4)
      {
        name: 'Rose & Peony Botanical Luminous Serum',
        slug: 'rose-peony-botanical-luminous-serum',
        sku: 'MRM-CS-401',
        cat: 'cosmetics',
        price: 2650,
        sale_price: 2250,
        stock: 27,
        desc: 'Lightweight niacinamide and rosewater glow serum in frosted glass dropper bottle for daily hydration under makeup.',
        images: [
          '/src/assets/images/prod_cosmetics_skincare_1796108229034.jpg',
          '/src/assets/images/hero_cosmetics_beauty_1796108227329.jpg',
        ],
        sizes: ['30 ml'],
        colors: ['Rose Glass'],
        tags: ['serum', 'skincare', 'glow', 'rose'],
        featured: 1,
        isNew: 1,
        bestseller: 1,
      },
      {
        name: 'Velvet Matte Soft-Focus Lip Tint',
        slug: 'velvet-matte-soft-focus-lip-tint',
        sku: 'MRM-CS-402',
        cat: 'cosmetics',
        price: 1250,
        sale_price: null,
        stock: 44,
        desc: 'Whipped cushion-matte pigment enriched with jojoba oil for weightless, non-drying all-day color.',
        images: [
          '/src/assets/images/hero_cosmetics_beauty_1796108227329.jpg',
          '/src/assets/images/prod_cosmetics_skincare_1796108229034.jpg',
        ],
        sizes: ['4 ml'],
        colors: ['Blush Rose', 'Spiced Terracotta', 'Nude Fig'],
        tags: ['lipstick', 'lip tint', 'matte', 'makeup'],
        featured: 1,
        isNew: 0,
        bestseller: 1,
      },
      {
        name: 'Sculpted Silk Matte Compact Powder',
        slug: 'sculpted-silk-matte-compact-powder',
        sku: 'MRM-CS-403',
        cat: 'cosmetics',
        price: 1750,
        sale_price: 1490,
        stock: 30,
        desc: 'Finely milled oil-control pressed powder with built-in mirror and velvety puff for shine-free natural coverage.',
        images: ['/products/cosmetics-compact.svg', '/src/assets/images/hero_cosmetics_beauty_1796108227329.jpg'],
        sizes: ['10 g'],
        colors: ['Ivory Beige', 'Warm Sand', 'Honey Tan'],
        tags: ['compact', 'face powder', 'makeup'],
        featured: 0,
        isNew: 0,
        bestseller: 0,
      },
      {
        name: 'Artisan Kabuki & Blending Brush Set',
        slug: 'artisan-kabuki-blending-brush-set',
        sku: 'MRM-CS-404',
        cat: 'cosmetics',
        price: 2100,
        sale_price: null,
        stock: 19,
        desc: 'Ultra-soft vegan taklon bristles set in solid walnut handles with brushed brass ferrules for seamless powder and blush application.',
        images: ['/products/cosmetics-brushes.svg', '/src/assets/images/hero_cosmetics_beauty_1796108227329.jpg'],
        sizes: ['5-Brush Set'],
        colors: ['Walnut & Brass'],
        tags: ['brushes', 'kabuki', 'tools'],
        featured: 0,
        isNew: 1,
        bestseller: 0,
      },
    ];

    for (const p of seedProducts) {
      insertProd.run(
        p.name,
        p.slug,
        p.sku,
        catMap[p.cat],
        p.price,
        p.sale_price,
        p.stock,
        p.desc,
        JSON.stringify(p.images),
        JSON.stringify(p.sizes),
        JSON.stringify(p.colors),
        JSON.stringify(p.tags),
        p.featured,
        p.isNew,
        p.bestseller
      );
    }
  }

  // Seed coupons if empty
  const couponCount = (db.prepare('SELECT COUNT(*) as cnt FROM coupons').get() as { cnt: number }).cnt;
  if (couponCount === 0) {
    db.prepare(
      'INSERT INTO coupons (code, discount_type, discount_value, min_order, is_active) VALUES (?, ?, ?, ?, 1)'
    ).run('WELCOME10', 'percent', 10, 1500);
    db.prepare(
      'INSERT INTO coupons (code, discount_type, discount_value, min_order, is_active) VALUES (?, ?, ?, ?, 1)'
    ).run('MRM200', 'fixed', 200, 2000);
  }

  // Seed store settings if empty
  const settingsCount = (db.prepare('SELECT COUNT(*) as cnt FROM store_settings').get() as { cnt: number }).cnt;
  if (settingsCount === 0) {
    const defaultSettings = {
      storeName: 'M.R.M Store',
      logoUrl: 'https://i.postimg.cc/L6DzqqzH/M-R-M-Store-Colorful-Shopping-Logo.png',
      phone: '03073503198',
      whatsappNumber: '923073503198',
      email: 'raqim5566@gmail.com',
      address: 'Shop #1 Salman teris near jamiya millya collage malir Karachi',
      businessHours: 'Mon – Sat: 10:00 AM – 10:00 PM · Sun: 12:00 PM – 8:00 PM',
      currency: 'PKR',
      currencySymbol: 'Rs.',
      shippingFee: 200,
      freeShippingThreshold: 3000,
      codEnabled: true,
      maintenanceMode: false,
      lowStockThreshold: 8,
      socialLinks: {
        facebook: '',
        instagram: '',
        tiktok: '',
      },
    };
    db.prepare('INSERT INTO store_settings (key, value_json) VALUES (?, ?)').run(
      'main',
      JSON.stringify(defaultSettings)
    );
  }

  // Seed site content if empty
  const contentCount = (db.prepare('SELECT COUNT(*) as cnt FROM site_content').get() as { cnt: number }).cnt;
  if (contentCount === 0) {
    const defaultContent = {
      announcement: {
        enabled: true,
        text: 'Free delivery across Karachi on orders over Rs. 3,000 · Cash on Delivery nationwide · Stationery, Sports, Toys & Cosmetics · Malir, Karachi',
      },
      heroSlides: [
        {
          id: 'slide-1',
          kicker: 'Stationery & Study Essentials',
          title: 'Thoughtful tools for school, studio, and desk.',
          subtitle: 'Fountain pens, linen-bound journals, and precision drafting kits curated at M.R.M Store.',
          ctaLabel: 'Shop Stationery',
          ctaLink: '/category/stationery',
          image: '/src/assets/images/hero_stationery_studio_1796108225377.jpg',
        },
        {
          id: 'slide-2',
          kicker: 'Sports Gear & Active Play',
          title: 'Match-ready cricket, football, and court gear.',
          subtitle: 'Seasoned Kashmir willow bats, stitched match balls, and carbon rackets built for daily play.',
          ctaLabel: 'Explore Sports',
          ctaLink: '/category/sports',
          image: '/src/assets/images/hero_sports_athletic_1796108227299.jpg',
        },
        {
          id: 'slide-3',
          kicker: 'Cosmetics & Daily Care',
          title: 'Clean beauty staples and everyday glow.',
          subtitle: 'Botanical serums, velvet matte lip tints, and silk compact powders selected for lasting comfort.',
          ctaLabel: 'Shop Cosmetics',
          ctaLink: '/category/cosmetics',
          image: '/src/assets/images/hero_cosmetics_beauty_1796108227329.jpg',
        },
      ],
      about: {
        heading: 'Your neighborhood multi-department store in Malir, Karachi.',
        lead: 'Located at Shop #1, Salman Terrace near Jamia Millia College, Malir, M.R.M Store brings together four everyday departments under one roof.',
        story:
          'Whether students are picking up fresh notebooks and geometry kits before morning classes, local clubs are selecting match-grade cricket and football equipment, families are choosing safe tactile toys, or shoppers are refreshing their daily cosmetics routine, every item on our shelves is inspected for authentic quality and honest pricing.',
        highlights: [
          { title: 'Malir Storefront & Dispatch', detail: 'Visit Shop #1 near Jamia Millia College or order online for fast Karachi and nationwide courier dispatch.' },
          { title: 'Cash on Delivery Nationwide', detail: 'Pay at your doorstep across Pakistan with transparent Rs. 200 flat shipping or free delivery over Rs. 3,000.' },
          { title: 'Four Curated Departments', detail: 'Stationery, Sports Gear, Toys, and Cosmetics sourced directly from trusted distributors.' },
        ],
      },
      testimonials: [
        {
          id: 't1',
          name: 'Hamza Siddiqui',
          role: 'College Student',
          location: 'Malir, Karachi',
          quote: 'Picked up my drafting compass kit and linen notebooks right near Jamia Millia College. Clean stock and fair prices every visit.',
        },
        {
          id: 't2',
          name: 'Ayesha Tariq',
          role: 'Parent & Homemaker',
          location: 'Gulshan-e-Iqbal, Karachi',
          quote: 'Ordered wooden building blocks and the rose serum online with Cash on Delivery. Everything arrived neatly packed the very next afternoon.',
        },
        {
          id: 't3',
          name: 'Bilal Ahmed',
          role: 'Weekend Club Cricketer',
          location: 'Model Colony, Karachi',
          quote: 'The Kashmir willow bat and stitched leather ball held up wonderfully through our entire weekend tournament.',
        },
      ],
      faqs: [
        {
          id: 'f1',
          question: 'Where is M.R.M Store located?',
          answer: 'Our retail shop is at Shop #1, Salman Terrace, near Jamia Millia College, Malir, Karachi. You can also order online for delivery across Pakistan.',
        },
        {
          id: 'f2',
          question: 'What payment methods do you accept?',
          answer: 'We accept Cash on Delivery (COD) nationwide across Pakistan so you pay directly when your order arrives at your doorstep.',
        },
        {
          id: 'f3',
          question: 'How long does delivery take?',
          answer: 'Orders within Karachi typically arrive within 24 to 48 hours. Nationwide courier deliveries across Pakistan take 3 to 5 business days.',
        },
        {
          id: 'f4',
          question: 'How can I track my order?',
          answer: 'Use the Track Order page with your M.R.M order number and phone number to view live order confirmation and dispatch progress.',
        },
        {
          id: 'f5',
          question: 'What is your return or exchange policy?',
          answer: 'Unused, unopened stationery, sports gear, toys, and sealed cosmetics may be exchanged or returned within 7 days of delivery with your order receipt.',
        },
      ],
      policies: {
        privacy:
          'M.R.M Store collects only the contact and delivery information required to fulfill your order, verify Cash on Delivery shipments, and respond to customer inquiries. We never sell or rent customer contact details to third parties. For privacy requests, contact raqim5566@gmail.com or call 03073503198.',
        terms:
          'All prices are listed in Pakistani Rupees (PKR) and are subject to stock availability. Orders placed via Cash on Delivery may be confirmed by phone or WhatsApp prior to dispatch. Please inspect parcels upon arrival and notify us promptly of any transit damage.',
        shipping:
          'Standard flat-rate shipping is Rs. 200 across Pakistan. Orders totaling Rs. 3,000 or more qualify for complimentary shipping. Karachi orders typically deliver within 1–2 working days; out-of-city courier orders deliver within 3–5 working days.',
        returns:
          'Items may be returned or exchanged within 7 days of delivery provided they remain unused, in original packaging, and accompanied by the order number. Cosmetics must remain factory-sealed for hygiene reasons. Reach us on WhatsApp at 03073503198 to initiate an exchange.',
      },
    };
    db.prepare('INSERT INTO site_content (key, value_json) VALUES (?, ?)').run(
      'main',
      JSON.stringify(defaultContent)
    );
  } else {
    const existingRow = db.prepare('SELECT value_json FROM site_content WHERE key = ?').get('main') as
      | { value_json: string }
      | undefined;
    if (existingRow) {
      const parsedContent = JSON.parse(existingRow.value_json);
      if (parsedContent?.announcement?.text?.includes('WELCOME10')) {
        parsedContent.announcement.text =
          'Free delivery across Karachi on orders over Rs. 3,000 · Cash on Delivery nationwide · Stationery, Sports, Toys & Cosmetics · Malir, Karachi';
        db.prepare('UPDATE site_content SET value_json = ? WHERE key = ?').run(
          JSON.stringify(parsedContent),
          'main'
        );
      }
    }
  }
}
