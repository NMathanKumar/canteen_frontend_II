import { useState, useEffect, useCallback, useRef } from 'react';
import { Search, X, SlidersHorizontal, ChevronDown } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { menuApi } from '../../api';
import CustomerLayout from '../../components/layout/CustomerLayout';
import FoodCard from '../../components/ui/FoodCard';
import FoodDetailModal from '../../components/ui/FoodDetailModal';
import { SkeletonCard } from '../../components/ui/Card';
import EmptyState from '../../components/ui/EmptyState';
import { cn } from '../../utils';
import { useDebounce } from '../../hooks';

const CATEGORIES = [
  'All', 'Breakfast', 'Lunch', 'Dinner', 'Snacks', 'Bakery',
  'Beverages', 'Coffee', 'Tea', 'Juices', 'Desserts', 'Main Course',
  'Healthy Foods', 'Vegetarian',
];

const SORT_OPTIONS = [
  { value: '',          label: 'Default'         },
  { value: 'price_asc', label: 'Price: Low → High' },
  { value: 'price_desc',label: 'Price: High → Low' },
  { value: 'time_asc',  label: 'Fastest First'    },
];

const VEG_KEYWORDS = ['veg', 'salad', 'paneer', 'dal', 'idli', 'dosa', 'sambar', 'juice', 'tea', 'coffee', 'milk', 'fruit', 'curd', 'upma'];
function isVeg(item) {
  return VEG_KEYWORDS.some((k) => (item.name + ' ' + (item.category ?? '')).toLowerCase().includes(k));
}

function sortItems(items, sort) {
  if (!sort) return items;
  const copy = [...items];
  if (sort === 'price_asc')  return copy.sort((a, b) => a.price - b.price);
  if (sort === 'price_desc') return copy.sort((a, b) => b.price - a.price);
  if (sort === 'time_asc')   return copy.sort((a, b) => (a.preparationTime ?? 10) - (b.preparationTime ?? 10));
  return copy;
}

export default function MenuPage() {
  const location = useLocation();
  const qp = new URLSearchParams(location.search);

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState(qp.get('category') || 'All');
  const [searchInput, setSearchInput] = useState(qp.get('q') || '');
  const [sort, setSort] = useState('');
  const [availFilter, setAvailFilter] = useState('all'); // 'all' | 'veg' | 'nonveg'
  const [showOnlyAvailable, setShowOnlyAvailable] = useState(false);
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  const searchRef = useRef(null);
  const debouncedSearch = useDebounce(searchInput, 350);

  const fetchItems = useCallback(async () => {
    setLoading(true);
    try {
      let res;
      if (debouncedSearch.trim()) {
        res = await menuApi.search(debouncedSearch.trim(), { page, limit: 24 });
      } else {
        const params = { page, limit: 24 };
        if (category !== 'All') params.category = category;
        res = await menuApi.list(params);
      }
      setItems(res.data.data.items || []);
      setMeta(res.data.meta || null);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, category, page]);

  useEffect(() => { fetchItems(); }, [fetchItems]);
  useEffect(() => { setPage(1); }, [category, debouncedSearch]);

  // Client-side sort + veg filter (applied after fetch)
  const displayItems = (() => {
    let filtered = items;
    if (showOnlyAvailable) filtered = filtered.filter((i) => i.available);
    if (availFilter === 'veg')    filtered = filtered.filter((i) => isVeg(i));
    if (availFilter === 'nonveg') filtered = filtered.filter((i) => !isVeg(i));
    return sortItems(filtered, sort);
  })();

  const hasActiveFilters = sort || availFilter !== 'all' || showOnlyAvailable;

  return (
    <CustomerLayout>
      {/* ── Sticky header ──────────────────────────────────────────── */}
      <div className="sticky top-16 z-30 bg-gray-50/95 backdrop-blur-sm pt-4 pb-3 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 border-b border-gray-100/80 mb-6">
        {/* Search row */}
        <div className="flex gap-3 mb-3">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
            <input
              ref={searchRef}
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search dishes, categories…"
              className="w-full pl-12 pr-10 py-3 rounded-2xl border border-gray-200 bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-400 focus:border-transparent text-gray-900 text-sm hover:border-gray-300 transition-all"
            />
            {searchInput && (
              <button onClick={() => setSearchInput('')} className="absolute right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-gray-200 transition-colors">
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={cn(
              'flex items-center gap-2 px-4 py-3 rounded-2xl border text-sm font-medium transition-all shadow-sm',
              hasActiveFilters ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'
            )}
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span className="hidden sm:inline">Filters</span>
            {hasActiveFilters && <span className="w-2 h-2 rounded-full bg-brand-500 sm:hidden" />}
          </button>
        </div>

        {/* Expanded filter row */}
        {showFilters && (
          <div className="flex flex-wrap gap-2 pt-2 pb-1 animate-fade-in">
            {/* Sort */}
            <div className="relative">
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="appearance-none pl-3 pr-8 py-2 rounded-xl border border-gray-200 bg-white text-xs font-medium text-gray-700 focus:outline-none focus:ring-2 focus:ring-brand-400 cursor-pointer"
              >
                {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
              <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-gray-400 pointer-events-none" />
            </div>

            {/* Veg / Non-veg */}
            {['all', 'veg', 'nonveg'].map((v) => (
              <button
                key={v}
                onClick={() => setAvailFilter(v)}
                className={cn(
                  'px-3 py-2 rounded-xl border text-xs font-medium transition-all',
                  availFilter === v ? 'bg-brand-500 text-white border-brand-500' : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                )}
              >
                {v === 'all' ? '🍽 All' : v === 'veg' ? '🌿 Veg' : '🍗 Non-Veg'}
              </button>
            ))}

            {/* Available only */}
            <button
              onClick={() => setShowOnlyAvailable(!showOnlyAvailable)}
              className={cn(
                'px-3 py-2 rounded-xl border text-xs font-medium transition-all',
                showOnlyAvailable ? 'bg-green-500 text-white border-green-500' : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
              )}
            >
              ✅ Available only
            </button>

            {hasActiveFilters && (
              <button
                onClick={() => { setSort(''); setAvailFilter('all'); setShowOnlyAvailable(false); }}
                className="px-3 py-2 rounded-xl border border-red-200 bg-red-50 text-xs font-medium text-red-600 hover:bg-red-100 transition-colors"
              >
                <X className="w-3 h-3 inline mr-1" />Reset
              </button>
            )}
          </div>
        )}

        {/* Category chips */}
        {!debouncedSearch && (
          <div className="flex gap-2 overflow-x-auto scrollbar-hide mt-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={cn(
                  'flex-shrink-0 px-4 py-1.5 rounded-full text-xs font-medium transition-all whitespace-nowrap',
                  category === cat
                    ? 'bg-brand-500 text-white shadow-sm'
                    : 'bg-white text-gray-600 border border-gray-200 hover:border-brand-300 hover:text-brand-600'
                )}
              >
                {cat}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ── Results count ──────────────────────────────────────────── */}
      <div className="flex items-center justify-between mb-5">
        <p className="text-sm text-gray-500">
          {loading ? 'Loading…' : (
            <>
              <span className="font-semibold text-gray-700">{displayItems.length}</span>
              {` item${displayItems.length !== 1 ? 's' : ''}`}
              {debouncedSearch && <> for "<span className="text-brand-600">{debouncedSearch}</span>"</>}
              {!debouncedSearch && category !== 'All' && <> in <span className="text-brand-600">{category}</span></>}
            </>
          )}
        </p>
        {meta && meta.totalPages > 1 && (
          <span className="text-xs text-gray-400">Page {page} of {meta.totalPages}</span>
        )}
      </div>

      {/* ── Grid ───────────────────────────────────────────────────── */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
          {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : displayItems.length === 0 ? (
        <EmptyState
          icon={SlidersHorizontal}
          title="No items found"
          description="Try a different search term or clear the filters"
          action={
            <button
              onClick={() => { setSearchInput(''); setCategory('All'); setSort(''); setAvailFilter('all'); setShowOnlyAvailable(false); }}
              className="mt-2 px-5 py-2.5 bg-brand-500 text-white text-sm font-medium rounded-xl hover:bg-brand-600 transition-colors"
            >
              Clear all filters
            </button>
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5 animate-fade-in">
            {displayItems.map((item) => (
              <FoodCard key={item.foodId} item={item} onViewDetails={setSelectedItem} />
            ))}
          </div>

          {/* Pagination */}
          {meta && meta.totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-10">
              <button disabled={page <= 1} onClick={() => setPage(p => p - 1)} className="px-4 py-2 rounded-xl border border-gray-200 text-sm font-medium disabled:opacity-40 hover:bg-gray-50 transition-colors">
                ← Previous
              </button>
              <div className="flex gap-1">
                {Array.from({ length: Math.min(meta.totalPages, 5) }, (_, i) => {
                  const p = i + Math.max(1, page - 2);
                  if (p > meta.totalPages) return null;
                  return (
                    <button key={p} onClick={() => setPage(p)} className={cn('w-9 h-9 rounded-xl text-sm font-medium transition-colors', p === page ? 'bg-brand-500 text-white' : 'border border-gray-200 text-gray-600 hover:bg-gray-50')}>
                      {p}
                    </button>
                  );
                })}
              </div>
              <button disabled={page >= meta.totalPages} onClick={() => setPage(p => p + 1)} className="px-4 py-2 rounded-xl border border-gray-200 text-sm font-medium disabled:opacity-40 hover:bg-gray-50 transition-colors">
                Next →
              </button>
            </div>
          )}
        </>
      )}

      {/* Food detail modal */}
      {selectedItem && <FoodDetailModal item={selectedItem} onClose={() => setSelectedItem(null)} />}
    </CustomerLayout>
  );
}
