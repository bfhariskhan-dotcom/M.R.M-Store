import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  FolderTree,
  LayoutTemplate,
  Lock,
  LogOut,
  Mail,
  Package,
  Settings,
  ShoppingCart,
  Users,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Category, ContactMessage, NewsletterSubscriber, Order, Product } from '../types';
import { AdminProductsPanel } from '../components/admin/AdminProductsPanel';
import { AdminOrdersPanel } from '../components/admin/AdminOrdersPanel';
import {
  AdminCategoriesPanel,
  AdminContentPanel,
  AdminSettingsPanel,
} from '../components/admin/AdminContentSettingsPanel';

type AdminTab =
  | 'overview'
  | 'products'
  | 'categories'
  | 'orders'
  | 'customers'
  | 'content'
  | 'messages'
  | 'settings';

interface OverviewData {
  metrics: {
    totalOrders: number;
    totalSales: number;
    pendingOrders: number;
    completedOrders: number;
    totalProducts: number;
    totalCustomers: number;
    lowStockCount: number;
  };
  lowStockProducts: Product[];
  recentOrders: Order[];
  categoryDistribution: { name: string; productCount: number; totalStock: number }[];
}

interface CustomerSummary {
  phone: string;
  name: string;
  email: string;
  city: string;
  address: string;
  orderCount: number;
  totalSpent: number;
  lastOrderAt: string;
}

export const AdminPage: React.FC = () => {
  const { settings, content, adminToken, setAdminToken, refreshBootstrap, showToast } = useStore();
  const [passwordInput, setPasswordInput] = useState('');
  const [loginError, setLoginError] = useState('');
  const [isDefaultPassword, setIsDefaultPassword] = useState(false);
  const [loggingIn, setLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<CustomerSummary[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>([]);
  const [backendAvailable, setBackendAvailable] = useState<boolean | null>(null);

  useEffect(() => {
    fetch('/api/admin/status')
      .then((r) => {
        const ct = r.headers.get('content-type') || '';
        if (!r.ok || !ct.includes('application/json')) return null;
        return r.json();
      })
      .then((data) => {
        if (data) {
          setBackendAvailable(true);
          setIsDefaultPassword(Boolean(data.isDefaultPassword));
        } else {
          setBackendAvailable(false);
        }
      })
      .catch(() => setBackendAvailable(false));
  }, []);

  const loadAdminData = useCallback(async () => {
    if (!adminToken) return;
    const headers = { Authorization: `Bearer ${adminToken}` };
    const [ovRes, prodRes, catRes, ordRes, custRes, msgRes, subRes] = await Promise.all([
      fetch('/api/admin/overview', { headers }),
      fetch('/api/admin/products', { headers }),
      fetch('/api/admin/categories', { headers }),
      fetch('/api/admin/orders', { headers }),
      fetch('/api/admin/customers', { headers }),
      fetch('/api/admin/messages', { headers }),
      fetch('/api/admin/newsletter', { headers }),
    ]);

    if (ovRes.status === 401) {
      setAdminToken(null);
      return;
    }

    if (ovRes.ok) setOverview(await ovRes.json());
    if (prodRes.ok) setProducts((await prodRes.json()).products || []);
    if (catRes.ok) setCategories((await catRes.json()).categories || []);
    if (ordRes.ok) setOrders((await ordRes.json()).orders || []);
    if (custRes.ok) setCustomers((await custRes.json()).customers || []);
    if (msgRes.ok) setMessages((await msgRes.json()).messages || []);
    if (subRes.ok) setSubscribers((await subRes.json()).subscribers || []);
    await refreshBootstrap();
  }, [adminToken, refreshBootstrap, setAdminToken]);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordInput }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLoginError(data.error || 'Authentication failed');
        return;
      }
      setIsDefaultPassword(Boolean(data.isDefaultPassword));
      setAdminToken(data.token);
      setPasswordInput('');
    } finally {
      setLoggingIn(false);
    }
  };

  if (backendAvailable === false) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <div className="bg-white border border-[#E6E2DA] rounded-xl p-8 space-y-4 shadow-sm">
          <div className="w-12 h-12 rounded-lg bg-[#F2EFE9] text-[#D94B2B] flex items-center justify-center mx-auto">
            <Lock className="w-5 h-5" />
          </div>
          <h1 className="text-xl font-bold text-[#141619]">Showcase Demo Mode</h1>
          <p className="text-xs sm:text-sm text-[#5A616A] leading-relaxed">
            This storefront is currently running in Showcase Demo mode. Product editing, deletion, duplication, and
            authentication will be activated once Firebase is connected.
          </p>
          <Link
            to="/"
            className="inline-block px-5 py-2.5 bg-[#141619] hover:bg-[#D94B2B] text-white text-xs font-semibold rounded-md transition-colors"
          >
            Back to Storefront
          </Link>
        </div>
      </div>
    );
  }

  if (!adminToken) {
    return (
      <div className="max-w-md mx-auto px-4 py-20">
        <div className="bg-white border border-[#E6E2DA] rounded-xl p-7 space-y-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#141619] text-white flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-[#141619]">Store Admin</h1>
              <p className="text-xs text-[#5A616A]">Sign in to manage M.R.M Store inventory and orders</p>
            </div>
          </div>

          {isDefaultPassword && (
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-md text-xs text-amber-800">
              Temporary development password <span className="font-mono-num font-bold">0000</span> is active. Update it
              in Settings after signing in.
            </div>
          )}

          {loginError && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-md text-xs text-red-700">{loginError}</div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#3A4047] mb-1">Admin Password</label>
              <input
                type="password"
                required
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="Enter admin password"
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F7] border border-[#E6E2DA] rounded-md"
              />
            </div>
            <button
              type="submit"
              disabled={loggingIn}
              className="w-full py-2.5 bg-[#141619] hover:bg-[#D94B2B] text-white text-sm font-semibold rounded-md transition-colors"
            >
              {loggingIn ? 'Verifying...' : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const tabs: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Overview', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'products', label: 'Products', icon: <Package className="w-4 h-4" /> },
    { id: 'categories', label: 'Categories', icon: <FolderTree className="w-4 h-4" /> },
    { id: 'orders', label: 'Orders', icon: <ShoppingCart className="w-4 h-4" /> },
    { id: 'customers', label: 'Customers', icon: <Users className="w-4 h-4" /> },
    { id: 'content', label: 'Content', icon: <LayoutTemplate className="w-4 h-4" /> },
    { id: 'messages', label: 'Inquiries', icon: <Mail className="w-4 h-4" /> },
    { id: 'settings', label: 'Settings', icon: <Settings className="w-4 h-4" /> },
  ];

  const markMessageStatus = async (id: number, status: 'unread' | 'resolved') => {
    await fetch(`/api/admin/messages/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ status }),
    });
    await loadAdminData();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E6E2DA] pb-5 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[#141619]">M.R.M Store Dashboard</h1>
          <p className="text-xs text-[#5A616A]">Manage products, categories, customer orders, and storefront content.</p>
        </div>

        <div className="flex items-center gap-3">
          {isDefaultPassword && (
            <button
              type="button"
              onClick={() => setActiveTab('settings')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 border border-amber-300 text-amber-800 rounded-md text-xs font-semibold"
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>Change Temp Password</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setAdminToken(null)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#E6E2DA] bg-white text-xs font-semibold rounded-md hover:bg-[#FAF9F7]"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 mb-6 border-b border-[#F0EDE6]">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveTab(t.id)}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
              activeTab === t.id
                ? 'bg-[#141619] text-white'
                : 'bg-white border border-[#E6E2DA] text-[#3A4047] hover:text-[#141619]'
            }`}
          >
            {t.icon}
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && overview && (
        <div className="space-y-8">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              { label: 'Total Orders', value: overview.metrics.totalOrders },
              {
                label: 'Total Sales',
                value: `${settings.currencySymbol} ${overview.metrics.totalSales.toLocaleString()}`,
              },
              { label: 'Pending Orders', value: overview.metrics.pendingOrders },
              { label: 'Completed Orders', value: overview.metrics.completedOrders },
              { label: 'Total Products', value: overview.metrics.totalProducts },
              { label: 'Total Customers', value: overview.metrics.totalCustomers },
            ].map((kpi) => (
              <div key={kpi.label} className="bg-white border border-[#E6E2DA] rounded-lg p-4">
                <p className="text-xs text-[#5A616A]">{kpi.label}</p>
                <p className="text-xl font-bold text-[#141619] tabular-nums mt-1">{kpi.value}</p>
              </div>
            ))}
          </div>

          <div className="grid lg:grid-cols-12 gap-6">
            {/* Inventory by Department */}
            <div className="lg:col-span-6 bg-white border border-[#E6E2DA] rounded-lg p-5 space-y-4">
              <h2 className="text-sm font-bold text-[#141619]">Stock by Department</h2>
              <div className="space-y-3">
                {overview.categoryDistribution.map((c) => {
                  const maxStock = Math.max(1, ...overview.categoryDistribution.map((d) => d.totalStock));
                  const pct = Math.round((c.totalStock / maxStock) * 100);
                  return (
                    <div key={c.name} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="font-semibold text-[#141619]">{c.name}</span>
                        <span className="text-[#5A616A] tabular-nums">
                          {c.productCount} products · {c.totalStock} units
                        </span>
                      </div>
                      <div className="h-2 bg-[#F2EFE9] rounded-full overflow-hidden">
                        <div className="h-full bg-[#D94B2B]" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Low-Stock Alerts */}
            <div className="lg:col-span-6 bg-white border border-[#E6E2DA] rounded-lg p-5 space-y-3">
              <h2 className="text-sm font-bold text-[#141619]">
                Low-Stock Items ({overview.lowStockProducts.length})
              </h2>
              {overview.lowStockProducts.length === 0 ? (
                <p className="text-xs text-[#5A616A] py-4">All products are sufficiently stocked.</p>
              ) : (
                <div className="divide-y divide-[#F0EDE6] text-xs">
                  {overview.lowStockProducts.map((p) => (
                    <div key={p.id} className="py-2 flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-[#141619]">{p.name}</p>
                        <p className="text-[#7B828A] font-mono-num">{p.sku}</p>
                      </div>
                      <span className="font-bold text-red-600 tabular-nums">{p.stock} left</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Recent Orders */}
          <div className="bg-white border border-[#E6E2DA] rounded-lg p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-bold text-[#141619]">Recent Orders</h2>
              <button type="button" onClick={() => setActiveTab('orders')} className="text-xs font-semibold text-[#D94B2B]">
                View All Orders
              </button>
            </div>
            {overview.recentOrders.length === 0 ? (
              <p className="text-xs text-[#5A616A] py-4">No orders placed yet.</p>
            ) : (
              <div className="divide-y divide-[#F0EDE6] text-xs">
                {overview.recentOrders.map((o) => (
                  <div key={o.id} className="py-2.5 flex items-center justify-between">
                    <div>
                      <span className="font-mono-num font-bold text-[#141619]">{o.order_number}</span>
                      <span className="text-[#5A616A] ml-2">{o.customer_name}</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="font-semibold text-[#D94B2B]">{o.order_status}</span>
                      <span className="font-bold tabular-nums">
                        {settings.currencySymbol} {o.total.toLocaleString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'products' && (
        <AdminProductsPanel
          token={adminToken}
          products={products}
          categories={categories}
          currencySymbol={settings.currencySymbol}
          onRefresh={loadAdminData}
          onToast={showToast}
        />
      )}

      {activeTab === 'categories' && (
        <AdminCategoriesPanel
          token={adminToken}
          categories={categories}
          onRefresh={loadAdminData}
          onToast={showToast}
        />
      )}

      {activeTab === 'orders' && (
        <AdminOrdersPanel
          token={adminToken}
          orders={orders}
          currencySymbol={settings.currencySymbol}
          onRefresh={loadAdminData}
          onToast={showToast}
        />
      )}

      {activeTab === 'customers' && (
        <div className="bg-white border border-[#E6E2DA] rounded-lg overflow-x-auto">
          {customers.length === 0 ? (
            <p className="p-8 text-center text-sm text-[#5A616A]">
              Customer profiles appear automatically as orders are placed.
            </p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="bg-[#FAF9F7] border-b border-[#E6E2DA] text-xs uppercase tracking-wider text-[#5A616A]">
                <tr>
                  <th className="p-3">Customer</th>
                  <th className="p-3">Phone</th>
                  <th className="p-3">City / Address</th>
                  <th className="p-3">Orders</th>
                  <th className="p-3">Total Spent</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0EDE6]">
                {customers.map((c) => (
                  <tr key={c.phone}>
                    <td className="p-3 font-semibold text-[#141619]">
                      {c.name}
                      {c.email && <span className="block text-xs font-normal text-[#5A616A]">{c.email}</span>}
                    </td>
                    <td className="p-3 text-xs tabular-nums">{c.phone}</td>
                    <td className="p-3 text-xs text-[#3A4047]">
                      {c.city} — {c.address}
                    </td>
                    <td className="p-3 text-xs font-semibold tabular-nums">{c.orderCount}</td>
                    <td className="p-3 text-xs font-bold tabular-nums">
                      {settings.currencySymbol} {c.totalSpent.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {activeTab === 'content' && (
        <AdminContentPanel
          token={adminToken}
          content={content}
          onRefresh={loadAdminData}
          onToast={showToast}
        />
      )}

      {activeTab === 'messages' && (
        <div className="space-y-6">
          <div className="space-y-3">
            <h2 className="text-sm font-bold text-[#141619]">Contact Inquiries ({messages.length})</h2>
            {messages.length === 0 ? (
              <div className="bg-white border border-[#E6E2DA] rounded-lg p-8 text-center text-sm text-[#5A616A]">
                No customer contact inquiries yet.
              </div>
            ) : (
              messages.map((m) => (
                <div key={m.id} className="bg-white border border-[#E6E2DA] rounded-lg p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-bold text-[#141619] text-sm">{m.name}</span>
                      <span className="text-[#5A616A]">· {m.phone}</span>
                      {m.email && <span className="text-[#5A616A]">· {m.email}</span>}
                    </div>
                    {m.subject && <p className="text-xs font-semibold text-[#D94B2B]">{m.subject}</p>}
                    <p className="text-sm text-[#3A4047]">{m.message}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => markMessageStatus(m.id, m.status === 'resolved' ? 'unread' : 'resolved')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold shrink-0 ${
                      m.status === 'resolved'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-[#141619] text-white'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{m.status === 'resolved' ? 'Resolved' : 'Mark Resolved'}</span>
                  </button>
                </div>
              ))
            )}
          </div>

          <div className="bg-white border border-[#E6E2DA] rounded-lg p-5 space-y-3">
            <h2 className="text-sm font-bold text-[#141619]">Newsletter Subscribers ({subscribers.length})</h2>
            {subscribers.length === 0 ? (
              <p className="text-xs text-[#5A616A]">No newsletter subscribers yet.</p>
            ) : (
              <div className="divide-y divide-[#F0EDE6] text-xs">
                {subscribers.map((s) => (
                  <div key={s.id} className="py-2 flex items-center justify-between">
                    <span className="font-medium text-[#141619]">{s.email}</span>
                    <span className="text-[#7B828A] tabular-nums">{new Date(s.created_at).toLocaleDateString()}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'settings' && (
        <AdminSettingsPanel
          token={adminToken}
          settings={settings}
          isDefaultPassword={isDefaultPassword}
          onPasswordChanged={() => setIsDefaultPassword(false)}
          onRefresh={loadAdminData}
          onToast={showToast}
        />
      )}
    </div>
  );
};
