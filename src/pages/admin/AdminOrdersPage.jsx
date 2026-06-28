import { useEffect, useState, useCallback } from 'react';
import { orderApi } from '../../api';
import AdminLayout from '../../components/layout/AdminLayout';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { Select } from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import { Skeleton } from '../../components/ui/Card';
import { formatCurrency, formatDate, STATUS_COLORS, PAYMENT_COLORS } from '../../utils';
import toast from 'react-hot-toast';

const STATUSES = ['PLACED', 'ACCEPTED', 'PREPARING', 'READY', 'DELIVERED', 'CANCELLED'];
const TRANSITIONS = {
  PLACED: ['ACCEPTED', 'CANCELLED'],
  ACCEPTED: ['PREPARING', 'CANCELLED'],
  PREPARING: ['READY', 'CANCELLED'],
  READY: ['DELIVERED', 'CANCELLED'],
  DELIVERED: [],
  CANCELLED: [],
};

function OrderDetailModal({ order, onClose, onUpdate }) {
  const [newStatus, setNewStatus] = useState('');
  const [updating, setUpdating] = useState(false);
  if (!order) return null;
  const allowed = TRANSITIONS[order.orderStatus] || [];

  const handleUpdate = async () => {
    if (!newStatus) return;
    setUpdating(true);
    try {
      await orderApi.updateStatus(order.orderId, newStatus);
      toast.success(`Order status → ${newStatus}`);
      onUpdate();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally { setUpdating(false); }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 text-sm">
        <div><p className="text-gray-400 text-xs">Order ID</p><p className="font-mono text-xs text-gray-700 mt-0.5">{order.orderId}</p></div>
        <div><p className="text-gray-400 text-xs">Customer</p><p className="font-medium text-gray-900 mt-0.5">{order.userName || '—'}</p></div>
        <div><p className="text-gray-400 text-xs">Status</p><div className="mt-0.5"><Badge className={STATUS_COLORS[order.orderStatus]}>{order.orderStatus}</Badge></div></div>
        <div><p className="text-gray-400 text-xs">Payment</p><div className="mt-0.5"><Badge className={PAYMENT_COLORS[order.paymentStatus]}>{order.paymentStatus}</Badge></div></div>
        <div><p className="text-gray-400 text-xs">Total</p><p className="font-bold text-gray-900 mt-0.5">{formatCurrency(order.totalAmount)}</p></div>
        <div><p className="text-gray-400 text-xs">Placed</p><p className="text-gray-700 mt-0.5">{formatDate(order.createdAt)}</p></div>
      </div>

      {/* Items */}
      <div className="border-t border-gray-100 pt-3">
        <p className="text-xs font-medium text-gray-400 mb-2">ITEMS</p>
        <div className="space-y-1.5 max-h-40 overflow-y-auto">
          {order.items?.map((item) => (
            <div key={item.orderItemId || item.foodId} className="flex justify-between text-sm">
              <span className="text-gray-700">{item.foodName || item.name} × {item.quantity}</span>
              <span className="font-medium">{formatCurrency(item.lineTotal)}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Update status */}
      {allowed.length > 0 && (
        <div className="border-t border-gray-100 pt-4 flex gap-3 items-end">
          <div className="flex-1">
            <Select label="Update Status" value={newStatus} onChange={(e) => setNewStatus(e.target.value)}>
              <option value="">Select next status…</option>
              {allowed.map(s => <option key={s} value={s}>{s}</option>)}
            </Select>
          </div>
          <Button onClick={handleUpdate} disabled={!newStatus} loading={updating}>Update</Button>
        </div>
      )}
      {allowed.length === 0 && <p className="text-xs text-gray-400 text-center py-2">Terminal status — no further updates</p>}
    </div>
  );
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    const params = { page, limit: 20 };
    if (statusFilter) params.orderStatus = statusFilter;
    try {
      const { data } = await orderApi.allAdmin(params);
      setOrders(data.data.items || []);
      setMeta(data.data.meta || data.meta || null);
    } catch { setOrders([]); }
    finally { setLoading(false); }
  }, [page, statusFilter]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { setPage(1); }, [statusFilter]);

  return (
    <AdminLayout>
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Orders</h1>
            <p className="text-sm text-gray-500 mt-1">{meta?.total ?? orders.length} total orders</p>
          </div>
        </div>

        {/* Status filter */}
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
          {['', ...STATUSES].map((s) => (
            <button key={s} onClick={() => setStatusFilter(s)}
              className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${statusFilter === s ? 'bg-brand-500 text-white border-brand-500' : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'}`}>
              {s || 'All'}
            </button>
          ))}
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/50">
                  {['Order ID','Customer','Items','Total','Order Status','Payment','Date','Action'].map(h => (
                    <th key={h} className="text-left px-5 py-3 text-xs text-gray-400 font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading ? Array.from({length:8}).map((_,i) => (
                  <tr key={i}><td colSpan={8} className="px-5 py-3"><Skeleton className="h-4"/></td></tr>
                )) : orders.map(order => (
                  <tr key={order.orderId} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                    <td className="px-5 py-3.5 font-mono text-xs text-gray-500">{order.orderId.slice(0,16)}…</td>
                    <td className="px-5 py-3.5 text-gray-700 max-w-[120px] truncate">{order.userName || '—'}</td>
                    <td className="px-5 py-3.5 text-gray-500">{order.items?.length ?? '?'}</td>
                    <td className="px-5 py-3.5 font-semibold">{formatCurrency(order.totalAmount)}</td>
                    <td className="px-5 py-3.5"><Badge className={STATUS_COLORS[order.orderStatus]}>{order.orderStatus}</Badge></td>
                    <td className="px-5 py-3.5"><Badge className={PAYMENT_COLORS[order.paymentStatus]}>{order.paymentStatus}</Badge></td>
                    <td className="px-5 py-3.5 text-gray-400 text-xs whitespace-nowrap">{formatDate(order.createdAt)}</td>
                    <td className="px-5 py-3.5">
                      <Button variant="ghost" size="sm" onClick={() => setSelectedOrder(order)}>View</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!loading && orders.length === 0 && <p className="text-center py-10 text-gray-400 text-sm">No orders found</p>}
          </div>
          {meta && meta.totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 p-4 border-t border-gray-100">
              <button disabled={page<=1} onClick={()=>setPage(p=>p-1)} className="px-3 py-1.5 rounded-lg border text-sm disabled:opacity-40 hover:bg-gray-50">Prev</button>
              <span className="text-sm text-gray-500">{page} / {meta.totalPages}</span>
              <button disabled={page>=meta.totalPages} onClick={()=>setPage(p=>p+1)} className="px-3 py-1.5 rounded-lg border text-sm disabled:opacity-40 hover:bg-gray-50">Next</button>
            </div>
          )}
        </div>
      </div>

      <Modal open={!!selectedOrder} onClose={() => setSelectedOrder(null)} title="Order Details" size="md">
        <OrderDetailModal order={selectedOrder} onClose={() => setSelectedOrder(null)} onUpdate={load} />
      </Modal>
    </AdminLayout>
  );
}
