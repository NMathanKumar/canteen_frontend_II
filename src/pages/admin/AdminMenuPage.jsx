import { useEffect, useState, useCallback } from 'react';
import { Plus, Search, Pencil, Trash2, ToggleLeft, ToggleRight, UtensilsCrossed } from 'lucide-react';
import { menuApi } from '../../api';
import AdminLayout from '../../components/layout/AdminLayout';
import Button from '../../components/ui/Button';
import { Input, Select } from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import Badge from '../../components/ui/Badge';
import EmptyState from '../../components/ui/EmptyState';
import { Skeleton } from '../../components/ui/Card';
import { formatCurrency } from '../../utils';
import toast from 'react-hot-toast';

const EMPTY_FORM = { name: '', description: '', category: '', price: '', imageUrl: '', available: true, preparationTime: 10 };

function FoodForm({ initial, onSave, onClose }) {
  const [form, setForm] = useState(initial || EMPTY_FORM);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setLoading(true);
    try {
      const payload = {
        ...form,
        price: Number(form.price),
        preparationTime: Number(form.preparationTime),
        available: Boolean(form.available),
      };
      await onSave(payload);
    } catch (err) {
      const apiErrors = err.response?.data?.errors;
      if (apiErrors) {
        const mapped = {};
        apiErrors.forEach(({ field, message }) => { mapped[field] = message; });
        setErrors(mapped);
      } else {
        toast.error(err.response?.data?.message || 'Failed to save');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2"><Input label="Name *" value={form.name} onChange={set('name')} placeholder="Masala Dosa" error={errors.name} required /></div>
        <Input label="Category *" value={form.category} onChange={set('category')} placeholder="Breakfast" error={errors.category} required />
        <Input label="Price (₹) *" type="number" step="0.01" min="0" value={form.price} onChange={set('price')} placeholder="60" error={errors.price} required />
        <Input label="Preparation Time (min)" type="number" min="1" max="180" value={form.preparationTime} onChange={set('preparationTime')} error={errors.preparationTime} />
        <div>
          <label className="text-sm font-medium text-gray-700">Available</label>
          <select value={String(form.available)} onChange={(e) => setForm({ ...form, available: e.target.value === 'true' })} className="mt-1 w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400">
            <option value="true">Yes</option>
            <option value="false">No</option>
          </select>
        </div>
        <div className="col-span-2">
          <Input label="Image URL" value={form.imageUrl || ''} onChange={set('imageUrl')} placeholder="https://..." error={errors.imageUrl} />
        </div>
        <div className="col-span-2">
          <label className="text-sm font-medium text-gray-700">Description</label>
          <textarea value={form.description || ''} onChange={set('description')} rows={3} placeholder="Brief description..." className="mt-1 w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400 resize-none" />
        </div>
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
        <Button type="submit" loading={loading}>{initial ? 'Update Item' : 'Add Item'}</Button>
      </div>
    </form>
  );
}

export default function AdminMenuPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState(null);
  const [modal, setModal] = useState(null); // null | { mode: 'add' | 'edit', item? }
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      let res;
      if (search.trim()) {
        res = await menuApi.search(search.trim(), { page, limit: 20 });
      } else {
        res = await menuApi.list({ page, limit: 20 });
      }
      setItems(res.data.data.items || []);
      setMeta(res.data.meta || null);
    } catch { setItems([]); }
    finally { setLoading(false); }
  }, [search, page]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { setPage(1); }, [search]);

  const handleAdd = async (payload) => {
    await menuApi.create(payload);
    toast.success('Food item added');
    setModal(null);
    load();
  };

  const handleEdit = async (payload) => {
    await menuApi.update(modal.item.foodId, payload);
    toast.success('Food item updated');
    setModal(null);
    load();
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await menuApi.delete(deleteTarget.foodId);
      toast.success('Food item deleted');
      setDeleteTarget(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    } finally { setDeleting(false); }
  };

  const handleToggle = async (item) => {
    try {
      await menuApi.setAvailability(item.foodId, !item.available);
      toast.success(`${item.name} marked ${!item.available ? 'available' : 'unavailable'}`);
      load();
    } catch { toast.error('Failed to update availability'); }
  };

  return (
    <AdminLayout>
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Menu Management</h1>
            <p className="text-sm text-gray-500 mt-1">{meta?.total ?? items.length} items</p>
          </div>
          <Button onClick={() => setModal({ mode: 'add' })}>
            <Plus className="w-4 h-4" /> Add Item
          </Button>
        </div>

        {/* Search */}
        <div className="relative max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search menu..." className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400 bg-white" />
        </div>

        {/* Table */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-gray-100 bg-gray-50/50">{['Item','Category','Price','Prep Time','Status','Actions'].map(h=><th key={h} className="text-left px-5 py-3 text-xs text-gray-400 font-medium">{h}</th>)}</tr></thead>
              <tbody>
                {loading ? Array.from({length:6}).map((_,i)=>(
                  <tr key={i}><td colSpan={6} className="px-5 py-3"><Skeleton className="h-4"/></td></tr>
                )) : items.map(item => (
                  <tr key={item.foodId} className="border-b border-gray-50 hover:bg-gray-50/40 transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        {item.imageUrl ? (
                          <img src={item.imageUrl} alt="" className="w-10 h-10 rounded-xl object-cover" onError={e=>{e.target.style.display='none'}} />
                        ) : (
                          <div className="w-10 h-10 bg-brand-50 rounded-xl flex items-center justify-center"><UtensilsCrossed className="w-5 h-5 text-brand-300"/></div>
                        )}
                        <div>
                          <p className="font-medium text-gray-900">{item.name}</p>
                          <p className="text-xs text-gray-400 truncate max-w-[180px]">{item.description || '—'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4"><Badge className="bg-gray-100 text-gray-600">{item.category}</Badge></td>
                    <td className="px-5 py-4 font-semibold text-gray-900">{formatCurrency(item.price)}</td>
                    <td className="px-5 py-4 text-gray-500">{item.preparationTime} min</td>
                    <td className="px-5 py-4">
                      <button onClick={() => handleToggle(item)} className="flex items-center gap-1.5 text-xs font-medium transition-colors">
                        {item.available ? <ToggleRight className="w-5 h-5 text-green-500" /> : <ToggleLeft className="w-5 h-5 text-gray-300" />}
                        <span className={item.available ? 'text-green-600' : 'text-gray-400'}>{item.available ? 'Available' : 'Unavailable'}</span>
                      </button>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex gap-2">
                        <button onClick={() => setModal({ mode: 'edit', item })} className="p-1.5 hover:bg-blue-50 hover:text-blue-600 text-gray-400 rounded-lg transition-colors"><Pencil className="w-4 h-4"/></button>
                        <button onClick={() => setDeleteTarget(item)} className="p-1.5 hover:bg-red-50 hover:text-red-600 text-gray-400 rounded-lg transition-colors"><Trash2 className="w-4 h-4"/></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!loading && items.length === 0 && <EmptyState icon={UtensilsCrossed} title="No items found" />}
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

      <Modal open={!!modal} onClose={() => setModal(null)} title={modal?.mode === 'add' ? 'Add Food Item' : 'Edit Food Item'} size="lg">
        {modal && <FoodForm initial={modal.item} onSave={modal.mode === 'add' ? handleAdd : handleEdit} onClose={() => setModal(null)} />}
      </Modal>

      <ConfirmDialog open={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete} loading={deleting}
        title="Delete Food Item" message={`Are you sure you want to delete "${deleteTarget?.name}"? This cannot be undone.`} confirmLabel="Delete" />
    </AdminLayout>
  );
}
