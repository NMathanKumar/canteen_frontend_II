import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  CheckCircle2, Clock, ChefHat, Package, Truck,
  XCircle, RefreshCw, ArrowLeft, MapPin,
} from 'lucide-react';
import { orderApi } from '../../api';
import CustomerLayout from '../../components/layout/CustomerLayout';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import { formatCurrency, formatDate, STATUS_COLORS, PAYMENT_COLORS, cn } from '../../utils';
import toast from 'react-hot-toast';

const STEPS = [
  { status: 'PLACED',    label: 'Order Placed',  icon: CheckCircle2, desc: 'We received your order' },
  { status: 'ACCEPTED',  label: 'Accepted',       icon: Clock,        desc: 'Canteen confirmed'      },
  { status: 'PREPARING', label: 'Preparing',      icon: ChefHat,      desc: 'Kitchen is cooking'     },
  { status: 'READY',     label: 'Ready',          icon: Package,      desc: 'Collect from counter'   },
  { status: 'DELIVERED', label: 'Delivered',      icon: Truck,        desc: 'Enjoy your meal!'       },
];
const STATUS_ORDER = ['PLACED', 'ACCEPTED', 'PREPARING', 'READY', 'DELIVERED'];

export default function OrderDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);

  const fetchOrder = useCallback(async (silent = false) => {
    if (!silent) setLoading(true); else setRefreshing(true);
    try {
      const { data } = await orderApi.getById(id);
      setOrder(data.data);
    } catch {
      toast.error('Order not found');
      navigate('/orders');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [id, navigate]);

  // Initial load
  useEffect(() => { fetchOrder(); }, [fetchOrder]);

  // Auto-refresh every 5s while active
  useEffect(() => {
    if (!order) return;
    if (['DELIVERED', 'CANCELLED'].includes(order.orderStatus)) return;
    const id = setInterval(() => fetchOrder(true), 5000);
    return () => clearInterval(id);
  }, [order?.orderStatus, fetchOrder]);

  const handleCancel = async () => {
    setCancelling(true);
    try {
      await orderApi.cancel(id);
      toast.success('Order cancelled');
      setConfirmCancel(false);
      fetchOrder();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cannot cancel this order');
    } finally {
      setCancelling(false);
    }
  };

  if (loading) return (
    <CustomerLayout>
      <div className="max-w-2xl mx-auto space-y-4 animate-pulse">
        <div className="h-8 w-48 bg-gray-200 rounded-xl" />
        <div className="h-44 bg-gray-200 rounded-2xl" />
        <div className="h-32 bg-gray-200 rounded-2xl" />
        <div className="h-24 bg-gray-200 rounded-2xl" />
      </div>
    </CustomerLayout>
  );

  if (!order) return null;

  const currentStep = STATUS_ORDER.indexOf(order.orderStatus);
  const isCancelled = order.orderStatus === 'CANCELLED';
  const isTerminal  = ['DELIVERED', 'CANCELLED'].includes(order.orderStatus);
  const canCancel   = ['PLACED', 'ACCEPTED'].includes(order.orderStatus);

  return (
    <CustomerLayout>
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Link to="/orders" className="p-2 hover:bg-gray-100 rounded-xl transition-colors text-gray-400">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <h1 className="text-xl font-bold text-gray-900">Order Tracking</h1>
              <p className="text-xs text-gray-400 font-mono mt-0.5">{order.orderId}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {!isTerminal && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 bg-green-50 rounded-full">
                <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                <span className="text-xs text-green-700 font-medium">Live</span>
              </div>
            )}
            <button
              onClick={() => fetchOrder(true)}
              disabled={refreshing}
              className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
              title="Refresh"
            >
              <RefreshCw className={cn('w-4 h-4 text-gray-500', refreshing && 'animate-spin')} />
            </button>
            {canCancel && (
              <button
                onClick={() => setConfirmCancel(true)}
                className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-red-500 hover:bg-red-50 rounded-xl transition-colors"
              >
                <XCircle className="w-4 h-4" /> Cancel
              </button>
            )}
          </div>
        </div>

        {/* ── Status timeline ────────────────────────────────────────── */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm mb-4">
          {isCancelled ? (
            <div className="flex items-center gap-4 p-4 bg-red-50 rounded-xl">
              <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center shrink-0">
                <XCircle className="w-5 h-5 text-red-500" />
              </div>
              <div>
                <p className="font-semibold text-red-700">Order Cancelled</p>
                <p className="text-sm text-red-400 mt-0.5">This order was cancelled</p>
              </div>
            </div>
          ) : (
            <>
              {/* Active step headline */}
              {STEPS[currentStep] && (
                <div className="flex items-center gap-3 mb-6 p-3 bg-brand-50 rounded-xl border border-brand-100">
                  <div className="w-9 h-9 bg-brand-500 rounded-xl flex items-center justify-center shrink-0">
                    {(() => { const Icon = STEPS[currentStep].icon; return <Icon className="w-4 h-4 text-white" />; })()}
                  </div>
                  <div>
                    <p className="font-semibold text-brand-800 text-sm">{STEPS[currentStep].label}</p>
                    <p className="text-xs text-brand-500">{STEPS[currentStep].desc}</p>
                  </div>
                  <span className="ml-auto w-2 h-2 bg-brand-400 rounded-full animate-pulse" />
                </div>
              )}

              {/* Timeline */}
              <div className="space-y-0">
                {STEPS.map(({ status, label, icon: Icon, desc }, idx) => {
                  const done   = idx <= currentStep;
                  const active = idx === currentStep;
                  const last   = idx === STEPS.length - 1;
                  return (
                    <div key={status} className="flex gap-4">
                      {/* Left column: dot + line */}
                      <div className="flex flex-col items-center">
                        <div className={cn(
                          'w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-all duration-500 z-10',
                          done
                            ? 'bg-brand-500 text-white shadow-md shadow-brand-200'
                            : 'bg-gray-100 text-gray-400'
                        )}>
                          <Icon className="w-3.5 h-3.5" />
                        </div>
                        {!last && (
                          <div className={cn(
                            'w-0.5 flex-1 my-1 rounded-full transition-all duration-700',
                            idx < currentStep ? 'bg-brand-400' : 'bg-gray-100'
                          )} style={{ minHeight: 28 }} />
                        )}
                      </div>

                      {/* Right column: text */}
                      <div className={cn('pb-5', last && 'pb-0')}>
                        <p className={cn(
                          'font-semibold text-sm transition-colors',
                          active ? 'text-brand-700' : done ? 'text-gray-700' : 'text-gray-300'
                        )}>
                          {label}
                          {active && <span className="ml-2 text-xs font-normal text-brand-400 animate-pulse">● now</span>}
                        </p>
                        <p className={cn('text-xs mt-0.5', done ? 'text-gray-400' : 'text-gray-200')}>{desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>

        {/* ── Items ─────────────────────────────────────────────────── */}
        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm mb-4">
          <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Package className="w-4 h-4 text-brand-500" /> Items Ordered
          </h2>
          <div className="space-y-3">
            {order.items?.map((item, i) => (
              <div key={item.orderItemId || i} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2.5">
                  <span className="w-5 h-5 bg-brand-50 text-brand-600 text-xs font-bold rounded-md flex items-center justify-center shrink-0">
                    {item.quantity}
                  </span>
                  <span className="text-gray-700">{item.foodName || item.name}</span>
                </div>
                <span className="font-semibold text-gray-900">{formatCurrency(item.lineTotal)}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 pt-4 border-t border-dashed border-gray-100 space-y-2 text-sm">
            <div className="flex justify-between text-gray-400"><span>Subtotal</span><span>{formatCurrency(order.subtotal)}</span></div>
            <div className="flex justify-between text-gray-400"><span>Tax</span><span>{formatCurrency(order.tax)}</span></div>
            <div className="flex justify-between font-black text-gray-900 text-base">
              <span>Total</span><span className="text-brand-600">{formatCurrency(order.totalAmount)}</span>
            </div>
          </div>
        </div>

        {/* ── Meta ──────────────────────────────────────────────────── */}
        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-gray-400 text-xs mb-1.5">Order Status</p>
              <Badge className={STATUS_COLORS[order.orderStatus]}>{order.orderStatus}</Badge>
            </div>
            <div>
              <p className="text-gray-400 text-xs mb-1.5">Payment</p>
              <Badge className={PAYMENT_COLORS[order.paymentStatus]}>{order.paymentStatus}</Badge>
            </div>
            <div>
              <p className="text-gray-400 text-xs mb-1">Placed On</p>
              <p className="font-medium text-gray-700">{formatDate(order.createdAt)}</p>
            </div>
            {order.pickupTime && (
              <div>
                <p className="text-gray-400 text-xs mb-1">Pickup Time</p>
                <p className="font-medium text-gray-700">{formatDate(order.pickupTime)}</p>
              </div>
            )}
          </div>

          {order.orderStatus === 'DELIVERED' && (
            <div className="mt-4 pt-4 border-t border-gray-50">
              <Link
                to="/menu"
                className="w-full flex items-center justify-center gap-2 px-5 py-3 bg-brand-500 text-white font-semibold rounded-xl hover:bg-brand-600 transition-all text-sm"
              >
                🍽 Order Again
              </Link>
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={confirmCancel}
        onClose={() => setConfirmCancel(false)}
        onConfirm={handleCancel}
        loading={cancelling}
        title="Cancel Order"
        message="Are you sure you want to cancel this order? This cannot be undone."
        confirmLabel="Yes, Cancel Order"
      />
    </CustomerLayout>
  );
}
