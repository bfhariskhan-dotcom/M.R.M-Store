export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string;
  image: string;
  sort_order: number;
  is_visible: boolean;
  product_count?: number;
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  sku: string;
  category_id: number;
  category_name?: string;
  category_slug?: string;
  price: number;
  sale_price: number | null;
  stock: number;
  description: string;
  images: string[];
  sizes: string[];
  colors: string[];
  tags: string[];
  is_featured: boolean;
  is_new: boolean;
  is_bestseller: boolean;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProductReview {
  id: number;
  product_id: number;
  reviewer_name: string;
  rating: number;
  comment: string;
  created_at: string;
}

export interface OrderItem {
  productId: number;
  slug: string;
  name: string;
  sku: string;
  image: string;
  price: number;
  quantity: number;
  selectedSize?: string;
  selectedColor?: string;
}

export type OrderStatus =
  | 'Order Received'
  | 'Confirmed'
  | 'Processing'
  | 'Shipped'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Cancelled';

export type PaymentStatus = 'Pending' | 'Paid' | 'Failed' | 'Refunded';

export interface Order {
  id: number;
  order_number: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  address: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  notes: string;
  payment_method: 'cod';
  payment_status: PaymentStatus;
  order_status: OrderStatus;
  subtotal: number;
  shipping_fee: number;
  discount_amount: number;
  coupon_code: string | null;
  total: number;
  items: OrderItem[];
  internal_notes: string;
  shipping_tracking: string;
  created_at: string;
  updated_at: string;
}

export interface HeroSlide {
  id: string;
  kicker: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaLink: string;
  image: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  location: string;
  quote: string;
}

export interface SiteContent {
  announcement: {
    enabled: boolean;
    text: string;
  };
  heroSlides: HeroSlide[];
  about: {
    heading: string;
    lead: string;
    story: string;
    highlights: { title: string; detail: string }[];
  };
  testimonials: TestimonialItem[];
  faqs: FaqItem[];
  policies: {
    privacy: string;
    terms: string;
    shipping: string;
    returns: string;
  };
}

export interface StoreSettings {
  storeName: string;
  logoUrl: string;
  phone: string;
  whatsappNumber: string;
  email: string;
  address: string;
  businessHours: string;
  currency: string;
  currencySymbol: string;
  shippingFee: number;
  freeShippingThreshold: number;
  codEnabled: boolean;
  maintenanceMode: boolean;
  lowStockThreshold: number;
  socialLinks: {
    facebook: string;
    instagram: string;
    tiktok: string;
  };
}

export interface ContactMessage {
  id: number;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: 'unread' | 'resolved';
  created_at: string;
}

export interface NewsletterSubscriber {
  id: number;
  email: string;
  created_at: string;
}

export interface CartItem {
  key: string;
  productId: number;
  slug: string;
  name: string;
  sku: string;
  image: string;
  price: number;
  quantity: number;
  selectedSize?: string;
  selectedColor?: string;
  maxStock: number;
}
