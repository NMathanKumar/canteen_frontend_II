import { useEffect, useState } from 'react';
import { TrendingUp, ShoppingBag, Clock, CheckCircle2, IndianRupee } from 'lucide-react';
import { orderApi } from '../../api';
import AdminLayout from '../../components/layout/AdminLayout';
import Badge from '../../components/ui/Badge';
import { Skeleton } from '../../components/ui/Card';
import { formatCurrency, formatDate, STATUS_COLORS } from '../../utils';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm flex items-center gap-4">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
        <Icon className="w-6 h-6" />
      </div>
      <div>
        <p className="text-sm text-gray-500">{label}</p>
        <p className="text-2xl font-bold text-gray-900 mt-0.5">{value}</p>
      </div>
    </div>
  );
}

const PIE_COLORS = ['#f97316', '#3b82f6', '#8b5cf6', '#10b981', '#ef4444', '#f59e0b'];

export default function AdminDashboard() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    orderApi.allAdmin({ page: 1, limit: 100 })
      .then(({ data }) => setOrders(data.data.items || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  // Compute stats
  const today = new Date().toDateString();
  const todayOrders = orders.filter(o => new Date(o.createdAt).toDateString() === today);
  const todayRevenue = todayOrders.filter(o => o.paymentStatus === 'SUCCESS').reduce((s, o) => s + Number(o.totalAmount), 0);
  const pending = orders.filter(o => ['PLACED', 'ACCEPTED', 'PREPARING'].includes(o.orderStatus)).length;
  const completed = orders.filter(o => o.orderStatus === 'DELIVERED').length;

  // Bar chart: last 7 days orders
  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (6 - i));
    const label = d.toLocaleDateString('en-IN', { weekday: 'short' });
    const count = orders.filter(o => new Date(o.createdAt).toDateString() === d.toDateString()).length;
    return { label, count };
  });

  // Pie chart: status breakdown
  const statusMap = {};
  orders.forEach(o => { statusMap[o.orderStatus] = (statusMap[o.orderStatus] || 0) + 1; });
  const pieData = Object.entries(statusMap).map(([name, value]) => ({ name, value }));

  const latest = [...orders].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 8);

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-sm text-gray-500 mt-1">Overview of your canteen operations</p>
        </div>

        {/* Stats */}
        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{Array.from({length:4}).map((_,i)=><Skeleton key={i} className="h-24"/>)}</div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard icon={IndianRupee} label="Today's Revenue" value={formatCurrency(todayRevenue)} color="bg-brand-50 text-brand-600" />
            <StatCard icon={ShoppingBag} label="Today's Orders" value={todayOrders.length} color="bg-blue-50 text-blue-600" />
            <StatCard icon={Clock} label="Pending Orders" value={pending} color="bg-yellow-50 text-yellow-600" />
            <StatCard icon={CheckCircle2} label="Completed" value={completed} color="bg-green-50 text-green-600" />
          </div>
        )}

        {/* Charts */}
        <div className="grid lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
            <h2 className="font-semibold text-gray-900 mb-4">Orders — Last 7 Days</h2>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={last7} barSize={28}>
                <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} />
                <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} />
                <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 24px rgba(0,0,0,0.08)' }} />
                <Bar dataKey="count" fill="#f97316" radius={[8, 8, 0, 0]} name="Orders" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
            <h2 className="font-semibold text-gray-900 mb-4">Status Breakdown</h2>
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={75} paddingAngle={3} dataKey="value">
                    {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: 12, border: 'none' }} />
                  <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
            ) : <p className="text-sm text-gray-400 text-center mt-10">No data yet</p>}
          </div>
        </div>

        {/* Latest orders */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
          <div className="p-5 border-b border-gray-100 flex items-center justify-between">
            <h2 className="font-semibold text-gray-900">Latest Orders</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-gray-50">{['Order ID','Customer','Items','Total','Status','Payment','Time'].map(h=><th key={h} className="text-left px-5 py-3 text-xs text-gray-400 font-medium">{h}</th>)}</tr></thead>
              <tbody>
                {loading ? Array.from({length:5}).map((_,i)=>(
                  <tr key={i}><td colSpan={7} className="px-5 py-3"><Skeleton className="h-4"/></td></tr>
                )) : latest.map(order=>(
                  <tr key={order.orderId} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                    <td className="px-5 py-3 font-mono text-xs text-gray-500">{order.orderId.slice(0,16)}…</td>
                    <td className="px-5 py-3 text-gray-700">{order.userName || '—'}</td>
                    <td className="px-5 py-3 text-gray-500">{order.items?.length ?? '?'}</td>
                    <td className="px-5 py-3 font-semibold">{formatCurrency(order.totalAmount)}</td>
                    <td className="px-5 py-3"><Badge className={STATUS_COLORS[order.orderStatus]}>{order.orderStatus}</Badge></td>
                    <td className="px-5 py-3"><Badge className={`bg-gray-100 text-gray-600`}>{order.paymentStatus}</Badge></td>
                    <td className="px-5 py-3 text-gray-400 text-xs">{formatDate(order.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!loading && latest.length === 0 && <p className="text-center py-10 text-gray-400 text-sm">No orders yet</p>}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
