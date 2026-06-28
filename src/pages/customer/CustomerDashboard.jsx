import { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight, ShoppingBag, Clock, ChevronRight,
  UtensilsCrossed, Zap, Search,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { menuApi, orderApi } from '../../api';
import CustomerLayout from '../../components/layout/CustomerLayout';
import FoodCard from '../../components/ui/FoodCard';
import FoodDetailModal from '../../components/ui/FoodDetailModal';
import Badge from '../../components/ui/Badge';
import { SkeletonCard, Skeleton } from '../../components/ui/Card';
import { formatCurrency, formatDate, STATUS_COLORS, cn } from '../../utils';

// ─── Category config ────────────────────────────────────────────────────────
const CATEGORIES = [
  { label: 'Breakfast',    emoji: '🌅', color: 'bg-orange-50  text-orange-600  border-orange-100'  },
  { label: 'Lunch',        emoji: '🍱', color: 'bg-green-50   text-green-600   border-green-100'   },
  { label: 'Dinner',       emoji: '🌙', color: 'bg-indigo-50  text-indigo-600  border-indigo-100'  },
  { label: 'Snacks',       emoji: '🍟', color: 'bg-yellow-50  text-yellow-600  border-yellow-100'  },
  { label: 'Bakery',       emoji: '🥐', color: 'bg-amber-50   text-amber-600   border-amber-100'   },
  { label: 'Juices',       emoji: '🥤', color: 'bg-lime-50    text-lime-600    border-lime-100'     },
  { label: 'Coffee',       emoji: '☕', color: 'bg-stone-50   text-stone-600   border-stone-100'   },
  { label: 'Tea',          emoji: '🍵', color: 'bg-teal-50    text-teal-600    border-teal-100'    },
  { label: 'Desserts',     emoji: '🍰', color: 'bg-pink-50    text-pink-600    border-pink-100'    },
  { label: 'Main Course',  emoji: '🍛', color: 'bg-red-50     text-red-600     border-red-100'     },
  { label: 'Beverages',    emoji: '🧃', color: 'bg-sky-50     text-sky-600     border-sky-100'     },
  { label: 'Healthy Foods',emoji: '🥗', color: 'bg-emerald-50 text-emerald-600 border-emerald-100' },
];

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return { text: 'Good morning', emoji: '🌅' };
  if (h < 17) return { text: 'Good afternoon', emoji: '☀️' };
  return { text: 'Good evening', emoji: '🌙' };
}

// ─── Active Order Banner ─────────────────────────────────────────────────────
function ActiveOrderBanner({ order }) {
  const statusMsg = {
    PLACED:    { text: 'Your order has been placed',     color: 'bg-blue-500',   dot: 'bg-blue-300'   },
    ACCEPTED:  { text: 'Order accepted by canteen',      color: 'bg-purple-500', dot: 'bg-purple-300' },
    PREPARING: { text: 'Your food is being prepared 👨‍🍳', color: 'bg-yellow-500', dot: 'bg-yellow-300' },
    READY:     { text: 'Your order is ready! 🎉',         color: 'bg-green-500',  dot: 'bg-green-300'  },
  };
  const s = statusMsg[order.orderStatus];
  if (!s) return null;
  return (
    <Link to={`/orders/${order.orderId}`} className={cn('flex items-center justify-between px-5 py-3.5 rounded-2xl text-white mb-6 shadow-lg', s.color)}>
      <div className="flex items-center gap-3">
        <span className={cn('w-2.5 h-2.5 rounded-full animate-pulse', s.dot)} />
        <div>
          <p className="font-semibold text-sm">{s.text}</p>
          <p className="text-white/70 text-xs mt-0.5">Tap to track your order</p>
        </div>
      </div>
      <ChevronRight className="w-5 h-5 text-white/80 shrink-0" />
    </Link>
  );
}

export default function CustomerDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [menuItems, setMenuItems] = useState([]);
  const [loadingMenu, setLoadingMenu] = useState(true);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [selectedItem, setSelectedItem] = useState(null);
  const greeting = getGreeting();

  useEffect(() => {
    Promise.all([
      menuApi.list({ page: 1, limit: 18 }),
      orderApi.myOrders({ page: 1, limit: 6 }),
    ])
      .then(([menuRes, orderRes]) => {
        setMenuItems(menuRes?.data?.data?.items || []);
        setRecentOrders(orderRes?.data?.data?.items || []);
      })
      .catch(() => {
        setMenuItems([]);
        setRecentOrders([]);
      })
      .finally(() => {
        setLoadingMenu(false);
        setLoadingOrders(false);
      });
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (q) navigate(`/menu?q=${encodeURIComponent(q)}`);
    else navigate('/menu');
  };

  const activeOrder = recentOrders.find(
    (o) => !['DELIVERED', 'CANCELLED'].includes(o.orderStatus)
  );

  const todaySpecial = menuItems.slice(0, 4);
  const popularFoods = menuItems.slice(4, 10);
  const recommendedFoods = menuItems.slice(10, 14);

  return (
    <CustomerLayout>
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 via-brand-500 to-orange-400 p-6 sm:p-10 mb-8 shadow-xl shadow-brand-200">
        <div className="absolute -top-12 -right-12 w-48 h-48 bg-white/10 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute -bottom-10 -left-10 w-36 h-36 bg-white/10 rounded-full blur-xl pointer-events-none" />

        <div className="relative">
          <p className="text-brand-100 text-sm font-medium mb-1 flex items-center gap-1.5">
            {greeting.emoji} {greeting.text}
          </p>
          <h1 className="text-3xl sm:text-4xl font-black text-white mb-2 leading-tight">
            {user?.name?.split(' ')[0]}, what<br className="hidden sm:block" /> are you craving?
          </h1>
          <p className="text-brand-100 text-sm mb-6">
            Premium, fresh and made to order — delivered from our canteen to your hunger.
          </p>

          <form onSubmit={handleSearch} className="relative max-w-xl">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search dishes, snacks, drinks…"
              className="w-full pl-12 pr-28 py-3.5 rounded-2xl bg-white text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-white/50 shadow-lg placeholder-gray-400"
            />
            <button
              type="submit"
              className="absolute right-2 top-1/2 -translate-y-1/2 px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold rounded-xl transition-colors"
            >
              Search
            </button>
          </form>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-6">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/20 backdrop-blur-sm rounded-2xl text-white text-xs font-medium border border-white/30">
              <Zap className="w-3.5 h-3.5 text-yellow-300 fill-yellow-300" />
              Today’s Special
            </div>
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/20 backdrop-blur-sm rounded-2xl text-white text-xs font-medium border border-white/30">
              <Clock className="w-3.5 h-3.5" />
              Fast prep
            </div>
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/20 backdrop-blur-sm rounded-2xl text-white text-xs font-medium border border-white/30">
              <UtensilsCrossed className="w-3.5 h-3.5" />
              Crafted fresh
            </div>
          </div>
        </div>
      </section>

      {/* Active order */}
      {activeOrder ? <ActiveOrderBanner order={activeOrder} /> : null}

      {/* Quick Categories */}
      <section className="mb-10">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-900">Quick Categories</h2>
          <Link to="/menu" className="text-sm text-brand-600 font-medium flex items-center gap-1 hover:gap-2 transition-all">
            Continue ordering <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {CATEGORIES.slice(0, 10).map(({ label, emoji, color }) => (
            <Link
              key={label}
              to={`/menu?category=${encodeURIComponent(label)}`}
              className={cn(
                'group flex flex-col items-start gap-2 p-4 rounded-2xl border bg-white shadow-sm hover:shadow-md transition-all',
                'hover:-translate-y-0.5 active:scale-[0.99]',
                color
              )}

            >
              <span className="text-2xl leading-none">{emoji}</span>
              <span className="text-sm font-semibold text-gray-800 group-hover:text-brand-700 transition-colors">
                {label}
              </span>
              <span className="text-xs text-gray-400">Explore</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Today’s Special + Popular + Recommended */}
      <section className="mb-10 animate-fade-in">

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-gray-900">Today’s Special</h2>
              <Link to="/menu?category=Popular" className="text-sm text-brand-600 font-medium flex items-center gap-1 hover:gap-2 transition-all">
                View <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            {loadingMenu ? (
              <div className="grid grid-cols-2 gap-4">
                {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4">
                {todaySpecial.map((item) => (
                  <FoodCard key={item.foodId} item={item} onViewDetails={setSelectedItem} />
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-7">
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 mb-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-lg font-bold text-gray-900 mb-1">Popular Foods</h2>
                  <p className="text-sm text-gray-500">Crowd favorites — ordered again & again.</p>
                </div>
                <div className="flex items-center gap-2 px-3 py-2 rounded-2xl bg-brand-50 text-brand-700 text-xs font-semibold border border-brand-100">
                  <span className="w-2 h-2 rounded-full bg-brand-500" /> Trending
                </div>
              </div>

              {loadingMenu ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-5">
                  {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-5">
                  {popularFoods.slice(0, 6).map((item) => (
                    <FoodCard key={item.foodId} item={item} onViewDetails={setSelectedItem} />
                  ))}
                </div>
              )}

              {/* Promotional banner */}
              <div className="mt-6 rounded-3xl overflow-hidden border border-gray-100">
                <div className="p-5 bg-gradient-to-r from-gray-50 to-brand-50 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold text-brand-700">Limited-time offer</p>
                    <p className="text-sm font-bold text-gray-900 mt-1">Free dessert on orders above ₹200</p>
                    <p className="text-xs text-gray-500 mt-1">Applied automatically at checkout (UI demo)</p>
                  </div>
                  <Link
                    to="/menu"
                    className="shrink-0 inline-flex items-center gap-2 px-4 py-2.5 bg-brand-500 text-white text-sm font-semibold rounded-xl hover:bg-brand-600 transition-all"
                  >
                    Claim offer <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-gray-900">Recommended Foods</h2>
            <Link to="/menu" className="text-sm text-brand-600 font-medium flex items-center gap-1 hover:gap-2 transition-all">
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {loadingMenu ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {recommendedFoods.map((item) => (
                <FoodCard key={item.foodId} item={item} onViewDetails={setSelectedItem} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Recent Orders */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-900">Recent Orders</h2>
          <Link to="/orders" className="text-sm text-brand-600 font-medium flex items-center gap-1 hover:gap-2 transition-all">
            View all <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
          {loadingOrders ? (
            <div className="p-5 space-y-3">
              {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-14" />)}
            </div>
          ) : recentOrders.length === 0 ? (
            <div className="py-14 text-center">
              <ShoppingBag className="w-10 h-10 text-gray-200 mx-auto mb-3" />
              <p className="text-gray-500 font-semibold text-sm">No orders yet</p>
              <p className="text-gray-400 text-xs mt-1 mb-5">Start with today’s special — it’s delicious.</p>
              <Link
                to="/menu"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-brand-500 text-white text-sm font-medium rounded-xl hover:bg-brand-600 transition-colors shadow-sm"
              >
                <UtensilsCrossed className="w-4 h-4" /> Continue Ordering
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {recentOrders.slice(0, 5).map((order) => (
                <Link
                  key={order.orderId}
                  to={`/orders/${order.orderId}`}
                  className="flex items-center justify-between px-5 py-4 hover:bg-gray-50/70 transition-colors group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 bg-brand-50 rounded-xl flex items-center justify-center shrink-0">
                      <ShoppingBag className="w-4 h-4 text-brand-500" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-gray-800 truncate font-mono">
                        {order.orderId.slice(0, 16)}…
                      </p>
                      <p className="text-xs text-gray-400">{formatDate(order.createdAt)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5 shrink-0">
                    <Badge className={STATUS_COLORS[order.orderStatus]}>{order.orderStatus}</Badge>
                    <span className="font-bold text-gray-900 text-sm">{formatCurrency(order.totalAmount)}</span>
                    <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-brand-500 transition-colors" />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {selectedItem ? (
        <FoodDetailModal item={selectedItem} onClose={() => setSelectedItem(null)} />
      ) : null}
    </CustomerLayout>
  );
}

