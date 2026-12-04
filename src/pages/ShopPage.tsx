import React, { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { motion } from 'motion/react';
import { useStore } from '../context/StoreContext';
import { Product } from '../types';
import { ProductCard } from '../components/ProductCard';
import { fetchCatalogProducts } from '../services/storeApi';
import { getDepartmentPalette } from '../utils/departmentColors';

export const ShopPage: React.FC = () => {
  const { slug: categorySlugParam } = useParams<{ slug?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const { categories, settings } = useStore();

  const initialQuery = searchParams.get('q') || '';
  const [query, setQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState(categorySlugParam || searchParams.get('category') || '');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sort, setSort] = useState('newest');
  const [products, setProducts] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [limit, setLimit] = useState(12);
  const [loading, setLoading] = useState(true);
  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => {
    setSelectedCategory(categorySlugParam || searchParams.get('category') || '');
    setQuery(searchParams.get('q') || '');
  }, [categorySlugParam, searchParams]);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    const fetchFiltered = async () => {
      setLoading(true);
      try {
        const data = await fetchCatalogProducts(
          {
            q: query.trim() || undefined,
            category: selectedCategory || undefined,
            minPrice: minPrice || undefined,
            maxPrice: maxPrice || undefined,
            inStock: inStockOnly,
            sort,
            limit,
          },
          controller.signal
        );
        if (active) {
          setProducts(data.products || []);
          setTotal(data.total || 0);
        }
      } catch {
        // Ignore aborted fetch
      } finally {
        if (active) setLoading(false);
      }
    };
    const timer = setTimeout(fetchFiltered, 120);
    return () => {
      active = false;
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, selectedCategory, minPrice, maxPrice, inStockOnly, sort, limit]);

  const activeCatObj = categories.find((c) => c.slug === selectedCategory);

  const resetFilters = () => {
    setQuery('');
    setMinPrice('');
    setMaxPrice('');
    setInStockOnly(false);
    setSort('newest');
    if (!categorySlugParam) setSelectedCategory('');
    setSearchParams({});
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header / Breadcrumb */}
      <div className="border-b border-[#E6E2DA] pb-6 mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <nav className="text-xs text-[#5A616A] mb-2 flex items-center gap-2">
            <Link to="/" className="hover:text-[#141619]">Home</Link>
            <span>/</span>
            <Link to="/shop" className="hover:text-[#141619]">Shop</Link>
            {activeCatObj && (
              <>
                <span>/</span>
                <span className="text-[#141619] font-medium">{activeCatObj.name}</span>
              </>
            )}
          </nav>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mrm-gradient-text">
            {activeCatObj ? activeCatObj.name : 'All Products'}
          </h1>
          <p className="text-sm text-[#5A616A] mt-1.5 max-w-2xl">
            {activeCatObj
              ? activeCatObj.description
              : 'Browse Stationery, Sports Equipment, Toys, and Cosmetics available at M.R.M Store.'}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setFiltersOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center gap-2 px-3.5 py-2 border border-[#FBCFE8] bg-white rounded-lg text-xs font-semibold text-[#141619]"
          >
            <SlidersHorizontal className="w-4 h-4 text-[#EC4899]" />
            <span>Filters</span>
          </button>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            aria-label="Sort products"
            className="px-3.5 py-2 bg-white border border-[#E6E2DA] rounded-lg text-xs font-semibold text-[#141619] focus:outline-none focus:border-[#8B5CF6]"
          >
            <option value="newest">Sort: Newest</option>
            <option value="popular">Sort: Popular</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        {/* Sidebar Filters */}
        <aside
          className={`lg:col-span-3 bg-gradient-to-b from-white via-[#FFF9FC] to-[#F5F3FF] border border-[#E9D5FF] rounded-xl p-5 space-y-6 shadow-sm ${
            filtersOpen ? 'block' : 'hidden lg:block'
          }`}
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#141619]">Filter Catalog</h2>
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-semibold text-[#EC4899] hover:underline"
            >
              Reset
            </button>
          </div>

          {/* Search */}
          <div>
            <label htmlFor="shop-search" className="block text-xs font-semibold text-[#3A4047] mb-1.5">
              Keyword Search
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-[#8B5CF6] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="shop-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search items or SKU..."
                className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-[#E6E2DA] rounded-lg focus:outline-none focus:border-[#EC4899]"
              />
            </div>
          </div>

          {/* Department */}
          <div>
            <p className="text-xs font-semibold text-[#3A4047] mb-2">Department</p>
            <div className="space-y-1.5">
              <Link
                to="/shop"
                onClick={() => setSelectedCategory('')}
                className={`block px-3 py-2 rounded-lg text-sm transition-all ${
                  selectedCategory === ''
                    ? 'mrm-btn-colorful font-semibold shadow-sm'
                    : 'text-[#3A4047] hover:bg-white'
                }`}
              >
                All Departments
              </Link>
              {categories.map((cat) => {
                const pal = getDepartmentPalette(cat.slug);
                return (
                  <Link
                    key={cat.id}
                    to={`/category/${cat.slug}`}
                    onClick={() => setSelectedCategory(cat.slug)}
                    className={`flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-all ${
                      selectedCategory === cat.slug
                        ? `bg-gradient-to-r ${pal.gradient} text-white font-semibold shadow-sm`
                        : 'text-[#3A4047] hover:bg-white'
                    }`}
                  >
                    <span>{cat.name}</span>
                    {typeof cat.product_count === 'number' && (
                      <span className="text-xs opacity-80 tabular-nums">{cat.product_count}</span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Price Range */}
          <div>
            <p className="text-xs font-semibold text-[#3A4047] mb-2">Price Range ({settings.currency})</p>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                min={0}
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                placeholder="Min"
                className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E2DA] rounded-md tabular-nums"
              />
              <input
                type="number"
                min={0}
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                placeholder="Max"
                className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E2DA] rounded-md tabular-nums"
              />
            </div>
          </div>

          {/* Stock */}
          <label className="flex items-center gap-2.5 text-sm text-[#141619] cursor-pointer">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => setInStockOnly(e.target.checked)}
              className="rounded border-[#E6E2DA] accent-[#D94B2B]"
            />
            <span>In Stock Only</span>
          </label>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          <div className="flex items-center justify-between mb-4 text-xs text-[#5A616A]">
            <span className="tabular-nums">
              Showing {products.length} of {total} products
            </span>
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="inline-flex items-center gap-1 text-[#141619] hover:text-[#D94B2B]"
              >
                <span>Clear "{query}"</span>
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {loading ? (
            <div className="grid grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-5">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="bg-white border border-[#E6E2DA] rounded-lg overflow-hidden animate-pulse">
                  <div className="aspect-[4/3] bg-[#F2EFE9]" />
                  <div className="p-3 space-y-2">
                    <div className="h-3 w-16 bg-[#E6E2DA] rounded" />
                    <div className="h-4 w-3/4 bg-[#E6E2DA] rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="bg-white border border-[#E6E2DA] rounded-lg p-10 text-center">
              <p className="text-sm font-semibold text-[#141619] mb-1">No matching products found</p>
              <p className="text-xs text-[#5A616A] mb-4">Try clearing your search or price filters.</p>
              <button
                type="button"
                onClick={resetFilters}
                className="px-4 py-2 bg-[#141619] text-white text-xs font-semibold rounded-md"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-5">
                {products.map((prod, idx) => (
                  <motion.div
                    key={prod.id}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: (idx % 6) * 0.04 }}
                  >
                    <ProductCard product={prod} />
                  </motion.div>
                ))}
              </div>

              {products.length < total && (
                <div className="mt-8 text-center">
                  <button
                    type="button"
                    onClick={() => setLimit((prev) => prev + 12)}
                    className="px-5 py-2.5 mrm-btn-colorful text-xs font-semibold rounded-lg shadow-sm"
                  >
                    Load More Products
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
