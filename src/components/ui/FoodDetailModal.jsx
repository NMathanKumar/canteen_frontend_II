import { useState, useCallback } from 'react';
import { X, Clock, Leaf, Drumstick, Star, Plus, Minus, ShoppingCart } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { formatCurrency, cn } from '../../utils';
import toast from 'react-hot-toast';

const FOOD_PLACEHOLDER = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&h=500&fit=crop&auto=format';
const VEG_KEYWORDS = ['veg', 'salad', 'paneer', 'dal', 'idli', 'dosa', 'sambar', 'juice', 'tea', 'coffee', 'milk', 'fruit', 'curd', 'raita', 'puri', 'upma'];

export default function FoodDetailModal({ item, onClose }) {
  const { cart, addItem, updateItem, removeItem } = useCart();
  const [loading, setLoading] = useState(false);

  if (!item) return null;

  const cartItem = cart?.items?.find((i) => i.foodId === item.foodId);
  const qty = cartItem?.quantity ?? 0;
  const isVeg = VEG_KEYWORDS.some((k) => (item.name + ' ' + (item.category ?? '')).toLowerCase().includes(k));

  const handleAdd = async () => {
    setLoading(true);
    try {
      await addItem(item.foodId, 1);
      toast.success(`${item.name} added to cart!`, { icon: '🛒' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add');
    } finally { setLoading(false); }
  };

  const handleIncrease = async () => {
    setLoading(true);
    try { await updateItem(item.foodId, qty + 1); }
    catch { toast.error('Update failed'); }
    finally { setLoading(false); }
  };

  const handleDecrease = async () => {
    setLoading(true);
    try {
      if (qty <= 1) await removeItem(item.foodId);
      else await updateItem(item.foodId, qty - 1);
    } catch { toast.error('Update failed'); }
    finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
      <div
        className="relative bg-white w-full sm:max-w-lg sm:rounded-2xl rounded-t-3xl shadow-2xl overflow-hidden animate-slide-up max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Image */}
        <div className="relative h-56 bg-gray-100 shrink-0">
          <img
            src={item.imageUrl || FOOD_PLACEHOLDER}
            alt={item.name}
            className="w-full h-full object-cover"
            onError={(e) => { e.currentTarget.src = FOOD_PLACEHOLDER; }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
          <button
            onClick={onClose}
            className="absolute top-3 right-3 w-8 h-8 bg-white/90 rounded-full flex items-center justify-center text-gray-600 hover:text-gray-900 shadow-sm transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="absolute bottom-3 left-3 flex gap-2">
            <span className={cn(
              'inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-semibold border',
              isVeg ? 'bg-green-50 text-green-700 border-green-200' : 'bg-red-50 text-red-700 border-red-200'
            )}>
              {isVeg ? <Leaf className="w-3 h-3" /> : <Drumstick className="w-3 h-3" />}
              {isVeg ? 'Veg' : 'Non-Veg'}
            </span>
            {!item.available && (
              <span className="px-2 py-0.5 bg-gray-900/80 text-white text-xs rounded font-medium">Unavailable</span>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="overflow-y-auto flex-1 p-5">
          <div className="flex items-start justify-between gap-3 mb-3">
            <h2 className="text-xl font-bold text-gray-900 leading-tight">{item.name}</h2>
            <div className="flex items-center gap-1 shrink-0 bg-yellow-50 px-2 py-1 rounded-lg">
              <Star className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
              <span className="text-xs font-semibold text-yellow-700">
                {(4.0 + (item.foodId?.charCodeAt(5) ?? 0) % 10 / 10).toFixed(1)}
              </span>
            </div>
          </div>

          {item.description && (
            <p className="text-sm text-gray-500 leading-relaxed mb-4">{item.description}</p>
          )}

          <div className="grid grid-cols-3 gap-3 mb-4">
            <div className="bg-gray-50 rounded-xl p-3 text-center">
              <Clock className="w-4 h-4 text-brand-500 mx-auto mb-1" />
              <p className="text-xs text-gray-500">Prep Time</p>
              <p className="text-sm font-semibold text-gray-800">{item.preparationTime ?? 10} min</p>
            </div>
            <div className="bg-gray-50 rounded-xl p-3 text-center">
              <span className="text-lg block mb-1">{isVeg ? '🌿' : '🍗'}</span>
              <p className="text-xs text-gray-500">Type</p>
              <p className="text-sm font-semibold text-gray-800">{isVeg ? 'Veg' : 'Non-Veg'}</p>
            </div>
            <div className="bg-gray-50 rounded-xl p-3 text-center">
              <span className="text-lg block mb-1">📦</span>
              <p className="text-xs text-gray-500">Category</p>
              <p className="text-sm font-semibold text-gray-800 truncate">{item.category}</p>
            </div>
          </div>
        </div>

        {/* Footer CTA */}
        <div className="p-4 border-t border-gray-100 bg-white shrink-0">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-400">Price</p>
              <p className="text-2xl font-black text-gray-900">{formatCurrency(item.price)}</p>
            </div>
            {item.available ? (
              qty === 0 ? (
                <button
                  onClick={handleAdd}
                  disabled={loading}
                  className="flex items-center gap-2 px-6 py-3 bg-brand-500 hover:bg-brand-600 text-white font-semibold rounded-xl transition-all active:scale-95 disabled:opacity-60 shadow-sm"
                >
                  {loading
                    ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    : <ShoppingCart className="w-4 h-4" />
                  }
                  Add to Cart
                </button>
              ) : (
                <div className="flex items-center gap-3 bg-brand-50 rounded-xl px-2 py-2">
                  <button onClick={handleDecrease} disabled={loading} className="w-8 h-8 rounded-xl bg-white shadow-sm flex items-center justify-center text-brand-600 hover:bg-brand-500 hover:text-white transition-all disabled:opacity-50">
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-8 text-center text-lg font-bold text-gray-900">{qty}</span>
                  <button onClick={handleIncrease} disabled={loading} className="w-8 h-8 rounded-xl bg-brand-500 flex items-center justify-center text-white hover:bg-brand-600 transition-all disabled:opacity-50">
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              )
            ) : (
              <span className="px-5 py-3 bg-gray-100 text-gray-400 font-medium rounded-xl text-sm">Out of Stock</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
