import { useEffect, useState, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Package, ChevronRight, PackageOpen, Clock, RefreshCw, Search } from 'lucide-react';
import { orderApi } from '../../api';
import CustomerLayout from '../../components/layout/CustomerLayout';
import Badge from '../../components/ui/Badge';
import { Skeleton } from '../../components/ui/Card';
import { formatCurrency, formatDate, STATUS_COLORS, PAYMENT_COLORS, cn } from '../../utils';


const STATUSES = ['', 'PLACED', 'ACCEPTED', 'PREPARING', 'READY', 'DELIVERED', 'CANCELLED'];

const STATUS_LABELS = {
  '': 'All',
  PLACED: 'Placed',
  ACCEPTED: 'Accepted',
  PREPARING: 'Preparing',
  READY: 'Ready',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
};

export default function OrdersPage() {

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState(null);
  const [statusFilter, setStatusFilter] = useState('');
  const [orderIdQuery, setOrderIdQuery] = useState('');


  const load = useCallback(() => {
    setLoading(true);
    const params = { page, limit: 10 };
    if (statusFilter) params.orderStatus = statusFilter;
    orderApi.myOrders(params)
      .then(({ data }) => {
        setOrders(data.data.items || []);
        setMeta(data.data.meta || data.meta || null);
      })
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, [page, statusFilter]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { setPage(1); }, [statusFilter]);

  const newestFirstOrders = useMemo(() => {
    const normalized = Array.isArray(orders) ? orders : [];
    return [...normalized].sort((a, b) => {
      const at = a?.createdAt ? new Date(a.createdAt).getTime() : 0;
      const bt = b?.createdAt ? new Date(b.createdAt).getTime() : 0;
      return bt - at;
    });
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = orderIdQuery.trim().toLowerCase();
    if (!q) return newestFirstOrders;
    return newestFirstOrders.filter((o) => (o.orderId || '').toLowerCase().includes(q));
  }, [newestFirstOrders, orderIdQuery]);


  return (
    <CustomerLayout>
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
           
          <div>
            <h1 className="text-2xl font-bold text-gray-900">My Orders</h1>
            <p className="text-sm text-gray-400 mt-0.5">
              {loading ? '…' : `${meta?.total ?? orders.length} order${(meta?.total ?? orders.length) !== 1 ? 's' : ''}`}
            </p>
          </div>
          <button
            onClick={load}
            disabled={loading}
            className="p-2.5 hover:bg-gray-100 rounded-xl transition-colors text-gray-400"
            title="Refresh"
          >
            <RefreshCw className={cn('w-4 h-4', loading && 'animate-spin')} />
          </button>
        </div>

        {/* Order ID search */}
        <div className="mb-4">
          <label className="block text-xs font-semibold text-gray-600 mb-1">Search by Order ID</label>
          <div className="relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={orderIdQuery}
              onChange={(e) => setOrderIdQuery(e.target.value)}
              placeholder="e.g. ORD-123"
              className="w-full pl-9 pr-3 py-3 rounded-2xl bg-white border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-100"
            />
            {orderIdQuery.trim() && (
              <button
                type="button"
                onClick={() => setOrderIdQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 px-2 py-1 text-xs rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-600"
                aria-label="Clear order search"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Status filter chips */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-6 scrollbar-hide">

          {STATUSES.map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={cn(
                'flex-shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all whitespace-nowrap',
                statusFilter === s
                  ? 'bg-brand-500 text-white border-brand-500 shadow-sm'
                  : 'bg-white text-gray-600 border-gray-200 hover:border-brand-300 hover:text-brand-600'
              )}
            >
              {STATUS_LABELS[s]}
            </button>
          ))}
        </div>

        {/* List */}
        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-28 rounded-2xl" />
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="py-24 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <PackageOpen className="w-8 h-8 text-gray-300" />
            </div>
            <p className="font-semibold text-gray-500">No orders found</p>
            <p className="text-sm text-gray-400 mt-1 mb-5">
              {statusFilter
                ? `No orders with status "${STATUS_LABELS[statusFilter]}"`
                : "You haven't placed any orders yet"}
            </p>
            <Link
              to="/menu"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-brand-500 text-white text-sm font-semibold rounded-xl hover:bg-brand-600 transition-colors"
            >
              Browse Menu
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredOrders.length === 0 ? (
              <div className="py-24 text-center">
                <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <PackageOpen className="w-8 h-8 text-gray-300" />
                </div>
                <p className="font-semibold text-gray-500">No Search Results</p>
                <p className="text-sm text-gray-400 mt-1 mb-5">
                  {orderIdQuery.trim()
                    ? `No orders match "${orderIdQuery.trim()}"`
                    : 'No orders found'}
                </p>
                <button
                  type="button"
                  onClick={() => setOrderIdQuery('')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-brand-500 text-white text-sm font-semibold rounded-xl hover:bg-brand-600 transition-colors"
                >
                  Clear Search
                </button>
              </div>
            ) : (
              filteredOrders.map((order) => {
                const isActive = !['DELIVERED', 'CANCELLED'].includes(order.orderStatus);
                return (
                  <Link
                    key={order.orderId}
                    to={`/orders/${order.orderId}`}
                    className={cn(
                      'block bg-white rounded-2xl border p-5 shadow-sm',
                      'hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 group',
                      isActive ? 'border-brand-100' : 'border-gray-100'
                    )}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div
                          className={cn(
                            'w-10 h-10 rounded-xl flex items-center justify-center shrink-0',
                            isActive ? 'bg-brand-50' : 'bg-gray-50'
                          )}
                        >
                          <Package
                            className={cn(
                              'w-5 h-5',
                              isActive ? 'text-brand-500' : 'text-gray-400'
                            )}
                          />
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900 text-sm font-mono">
                            {order.orderId.slice(0, 18)}…
                          </p>
                          <p className="text-xs text-gray-400 mt-0.5 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {formatDate(order.createdAt)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <Badge className={STATUS_COLORS[order.orderStatus]}>{order.orderStatus}</Badge>
                        <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-brand-500 transition-colors" />
                      </div>
                    </div>

                    <div className="flex items-center justify-between mt-4 pt-3.5 border-t border-gray-50">
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-gray-400">
                          {order.items?.length ?? '?'} item{(order.items?.length ?? 0) !== 1 ? 's' : ''}
                        </span>
                        <Badge className={PAYMENT_COLORS[order.paymentStatus]}>{order.paymentStatus}</Badge>
                      </div>
                      <span className="font-bold text-gray-900">{formatCurrency(order.totalAmount)}</span>
                    </div>

                    {isActive && (
                      <div className="mt-2.5 flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />
                        <span className="text-xs text-green-600 font-medium">Tap to track live</span>
                      </div>
                    )}
                  </Link>
                );
              })
            )}
          </div>
        )}
      
        {/* Pagination */}
        {meta && meta.totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-8">
            <button
              disabled={page <= 1}
              onClick={() => setPage(p => p - 1)}
              className="px-4 py-2 rounded-xl border border-gray-200 text-sm font-medium disabled:opacity-40 hover:bg-gray-50 transition-colors"
            >
              ← Previous
            </button>
            <span className="text-sm text-gray-500 px-2">{page} / {meta.totalPages}</span>
            <button
              disabled={page >= meta.totalPages}
              onClick={() => setPage(p => p + 1)}
              className="px-4 py-2 rounded-xl border border-gray-200 text-sm font-medium disabled:opacity-40 hover:bg-gray-50 transition-colors"
            >
              Next →
            </button>
          </div>
        )}
      </div>
    </CustomerLayout>
  );
}
