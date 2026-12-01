import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { CartItem, Category, Product, SiteContent, StoreSettings } from '../types';

interface ToastState {
  id: number;
  message: string;
  type: 'success' | 'error' | 'info';
}

interface StoreContextValue {
  settings: StoreSettings;
  content: SiteContent;
  categories: Category[];
  loading: boolean;
  refreshBootstrap: () => Promise<void>;
  cart: CartItem[];
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  addToCart: (product: Product, quantity?: number, size?: string, color?: string, openDrawer?: boolean) => void;
  updateQuantity: (key: string, quantity: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;
  cartCount: number;
  cartSubtotal: number;
  wishlist: number[];
  toggleWishlist: (productId: number) => void;
  isWishlisted: (productId: number) => boolean;
  recentlyViewed: Product[];
  recordViewedProduct: (product: Product) => void;
  adminToken: string | null;
  setAdminToken: (token: string | null) => void;
  quickViewProduct: Product | null;
  setQuickViewProduct: (product: Product | null) => void;
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
}

const defaultSettings: StoreSettings = {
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
  socialLinks: { facebook: '', instagram: '', tiktok: '' },
};

const defaultContent: SiteContent = {
  announcement: { enabled: false, text: '' },
  heroSlides: [],
  about: { heading: '', lead: '', story: '', highlights: [] },
  testimonials: [],
  faqs: [],
  policies: { privacy: '', terms: '', shipping: '', returns: '' },
};

const StoreContext = createContext<StoreContextValue | null>(null);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<StoreSettings>(defaultSettings);
  const [content, setContent] = useState<SiteContent>(defaultContent);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [toasts, setToasts] = useState<ToastState[]>([]);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('mrm_cart_v1');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [wishlist, setWishlist] = useState<number[]>(() => {
    try {
      const saved = localStorage.getItem('mrm_wishlist_v1');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [recentlyViewed, setRecentlyViewed] = useState<Product[]>(() => {
    try {
      const saved = localStorage.getItem('mrm_recent_v1');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const showToast = useCallback((message: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev.slice(-2), { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const refreshBootstrap = useCallback(async () => {
    try {
      const res = await fetch('/api/bootstrap');
      if (res.ok) {
        const data = await res.json();
        if (data.settings) setSettings({ ...defaultSettings, ...data.settings });
        if (data.content) setContent({ ...defaultContent, ...data.content });
        if (Array.isArray(data.categories)) setCategories(data.categories);
      }
    } catch {
      // Keep defaults on transient offline error
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshBootstrap();
  }, [refreshBootstrap]);

  useEffect(() => {
    try {
      localStorage.setItem('mrm_cart_v1', JSON.stringify(cart));
    } catch {
      // Ignore quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem('mrm_wishlist_v1', JSON.stringify(wishlist));
    } catch {
      // Ignore quota errors
    }
  }, [wishlist]);

  useEffect(() => {
    try {
      localStorage.setItem('mrm_recent_v1', JSON.stringify(recentlyViewed));
    } catch {
      // Ignore quota errors
    }
  }, [recentlyViewed]);

  const addToCart = useCallback(
    (product: Product, quantity = 1, size?: string, color?: string, openDrawer = true) => {
      if (product.stock <= 0) {
        showToast('This item is currently out of stock.', 'error');
        return;
      }
      const chosenSize = size || product.sizes[0] || undefined;
      const chosenColor = color || product.colors[0] || undefined;
      const key = `${product.id}__${chosenSize || ''}__${chosenColor || ''}`;
      const unitPrice = product.sale_price !== null ? product.sale_price : product.price;

      setCart((prev) => {
        const existing = prev.find((i) => i.key === key);
        if (existing) {
          const nextQty = Math.min(existing.quantity + quantity, product.stock);
          return prev.map((i) => (i.key === key ? { ...i, quantity: nextQty, price: unitPrice, maxStock: product.stock } : i));
        }
        return [
          ...prev,
          {
            key,
            productId: product.id,
            slug: product.slug,
            name: product.name,
            sku: product.sku,
            image: product.images[0] || '',
            price: unitPrice,
            quantity: Math.min(quantity, product.stock),
            selectedSize: chosenSize,
            selectedColor: chosenColor,
            maxStock: product.stock,
          },
        ];
      });

      if (openDrawer) {
        setIsCartOpen(true);
      } else {
        showToast(`Added ${product.name} to bag`);
      }
    },
    [showToast]
  );

  const updateQuantity = useCallback((key: string, quantity: number) => {
    setCart((prev) => {
      if (quantity <= 0) return prev.filter((i) => i.key !== key);
      return prev.map((i) => (i.key === key ? { ...i, quantity: Math.min(quantity, i.maxStock) } : i));
    });
  }, []);

  const removeFromCart = useCallback((key: string) => {
    setCart((prev) => prev.filter((i) => i.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const toggleWishlist = useCallback(
    (productId: number) => {
      setWishlist((prev) => {
        const exists = prev.includes(productId);
        showToast(exists ? 'Removed from saved items' : 'Saved to wishlist', 'info');
        return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      });
    },
    [showToast]
  );

  const isWishlisted = useCallback((productId: number) => wishlist.includes(productId), [wishlist]);

  const recordViewedProduct = useCallback((product: Product) => {
    setRecentlyViewed((prev) => [product, ...prev.filter((p) => p.id !== product.id)].slice(0, 6));
  }, []);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <StoreContext.Provider
      value={{
        settings,
        content,
        categories,
        loading,
        refreshBootstrap,
        cart,
        isCartOpen,
        setIsCartOpen,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        cartCount,
        cartSubtotal,
        wishlist,
        toggleWishlist,
        isWishlisted,
        recentlyViewed,
        recordViewedProduct,
        adminToken,
        setAdminToken,
        quickViewProduct,
        setQuickViewProduct,
        showToast,
      }}
    >
      {children}
      {/* Toast Notifications */}
      <div className="fixed bottom-20 right-5 z-50 flex flex-col gap-2 pointer-events-none max-w-xs w-full sm:w-auto">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto px-4 py-3 text-sm font-medium rounded-lg shadow-lg border transition-all ${
              t.type === 'error'
                ? 'bg-[#141619] text-white border-red-500/40'
                : 'bg-[#141619] text-white border-white/10'
            }`}
          >
            {t.message}
          </div>
        ))}
      </div>
    </StoreContext.Provider>
  );
};

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
