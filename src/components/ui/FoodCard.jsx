import { useState, useCallback } from 'react';
import { Plus, Minus, Clock, Leaf, Drumstick, Heart, Star, Eye } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { formatCurrency, cn } from '../../utils';
import toast from 'react-hot-toast';

const FOOD_PLACEHOLDER = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop&auto=format';

const VEG_KEYWORDS = ['veg', 'salad', 'paneer', 'dal', 'idli', 'dosa', 'sambar', 'juice', 'tea', 'coffee', 'milk', 'fruit', 'curd', 'raita', 'puri', 'upma'];

function isVegItem(name = '', category = '') {
  const t = (name + ' ' + category).toLowerCase();
  return VEG_KEYWORDS.some((k) => t.includes(k));
}

function VegBadge({ name, category }) {
  const veg = isVegItem(name, category);
  return (
    <span className={cn(
      'inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-xs font-semibold border',
      veg ? 'bg-green-50 text-green-700 border-green-200' : 'bg-red-50 text-red-700 border-red-200'
    )}>
      {veg ? <Leaf className="w-2.5 h-2.5" /> : <Drumstick className="w-2.5 h-2.5" />}
      {veg ? 'Veg' : 'Non-Veg'}
    </span>
  );
}

export default function FoodCard({ item, onViewDetails }) {
  const { cart, addItem, updateItem, removeItem } = useCart();
  const [loading, setLoading] = useState(false);
  const [fav, setFav] = useState(false);

  const cartItem = cart?.items?.find((i) => i.foodId === item.foodId);
  const qty = cartItem?.quantity ?? 0;

  const handleAdd = useCallback(async (e) => {
    e.stopPropagation();
    setLoading(true);
    try {
      await addItem(item.foodId, 1);
      toast.success(`${item.name} added!`, { icon: '🛒' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add item');
    } finally {
      setLoading(false);
    }
  }, [item.foodId, item.name, addItem]);

  const handleIncrease = useCallback(async (e) => {
    e.stopPropagation();
    setLoading(true);
    try { await updateItem(item.foodId, qty + 1); }
    catch { toast.error('Update failed'); }
    finally { setLoading(false); }
  }, [item.foodId, qty, updateItem]);

  const handleDecrease = useCallback(async (e) => {
    e.stopPropagation();
    setLoading(true);
    try {
      if (qty <= 1) await removeItem(item.foodId);
      else await updateItem(item.foodId, qty - 1);
    } catch { toast.error('Update failed'); }
    finally { setLoading(false); }
  }, [item.foodId, qty, updateItem, removeItem]);

  return (
    <div
      onClick={() => onViewDetails?.(item)}
      className={cn(
        'bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm',
        'hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group flex flex-col cursor-pointer',
        !item.available && 'opacity-70'
      )}
    >
      {/* Image */}
      <div className="relative overflow-hidden h-44 sm:h-48 bg-gray-100">
        <img
          src={item.imageUrl || FOOD_PLACEHOLDER}
          alt={item.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          onError={(e) => { e.currentTarget.src = FOOD_PLACEHOLDER; }}
          loading="lazy"
        />
        {/* Overlay on hover */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-all duration-300" />

        {/* Top badges */}
        <div className="absolute top-2.5 left-2.5 flex gap-1.5 flex-wrap">
          <VegBadge name={item.name} category={item.category} />
          {!item.available && (
            <span className="px-2 py-0.5 bg-gray-900/80 text-white text-xs rounded font-medium backdrop-blur-sm">
              Unavailable
            </span>
          )}
        </div>

        {/* Fav + Quick view */}
        <div className="absolute top-2.5 right-2.5 flex flex-col gap-1.5">
          <button
            onClick={(e) => { e.stopPropagation(); setFav(!fav); }}
            className={cn(
              'w-7 h-7 rounded-full flex items-center justify-center shadow-sm transition-all',
              fav ? 'bg-red-500 text-white' : 'bg-white/90 text-gray-400 hover:text-red-500'
            )}
            aria-label="Favourite"
          >
            <Heart className={cn('w-3.5 h-3.5', fav && 'fill-current')} />
          </button>
          {onViewDetails && (
            <button
              onClick={(e) => { e.stopPropagation(); onViewDetails(item); }}
              className="w-7 h-7 rounded-full bg-white/90 flex items-center justify-center shadow-sm text-gray-500 hover:text-brand-600 transition-colors opacity-0 group-hover:opacity-100"
              aria-label="Quick view"
            >
              <Eye className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Category pill */}
        <div className="absolute bottom-2.5 right-2.5">
          <span className="px-2 py-0.5 bg-white/90 backdrop-blur-sm text-xs font-semibold text-brand-600 rounded-lg shadow-sm">
            {item.category}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-start justify-between gap-2 mb-1">
          <h3 className="font-semibold text-gray-900 text-sm leading-tight line-clamp-1 flex-1">{item.name}</h3>
          {/* UI-only star rating */}
          <div className="flex items-center gap-0.5 shrink-0">
            <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
            <span className="text-xs text-gray-500 font-medium">{(4.0 + (item.foodId?.charCodeAt(5) ?? 0) % 10 / 10).toFixed(1)}</span>
          </div>
        </div>

        {item.description && (
          <p className="text-xs text-gray-400 line-clamp-2 flex-1 leading-relaxed">{item.description}</p>
        )}

        <div className="flex items-center gap-3 mt-2.5 text-xs text-gray-400">
          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3" />{item.preparationTime ?? 10} min
          </span>
        </div>

        {/* Price + Cart row */}
        <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-50">
          <span className="text-base font-bold text-gray-900">{formatCurrency(item.price)}</span>

          {item.available ? (
            qty === 0 ? (
              <button
                onClick={handleAdd}
                disabled={loading}
                className="flex items-center gap-1 px-3.5 py-1.5 bg-brand-500 hover:bg-brand-600 text-white text-xs font-semibold rounded-xl transition-all active:scale-95 disabled:opacity-60 shadow-sm hover:shadow-md"
              >
                {loading
                  ? <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  : <Plus className="w-3.5 h-3.5" />
                }
                Add
              </button>
            ) : (
              <div
                className="flex items-center gap-1.5 bg-brand-50 rounded-xl px-1 py-1"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  onClick={handleDecrease}
                  disabled={loading}
                  className="w-6 h-6 flex items-center justify-center rounded-lg bg-white shadow-sm text-brand-600 hover:bg-brand-500 hover:text-white transition-all disabled:opacity-50"
                >
                  <Minus className="w-3 h-3" />
                </button>
                <span className="w-5 text-center text-sm font-bold text-gray-900">{qty}</span>
                <button
                  onClick={handleIncrease}
                  disabled={loading}
                  className="w-6 h-6 flex items-center justify-center rounded-lg bg-brand-500 text-white hover:bg-brand-600 transition-all disabled:opacity-50"
                >
                  <Plus className="w-3 h-3" />
                </button>
              </div>
            )
          ) : (
            <span className="text-xs text-gray-400 font-medium px-3 py-1.5 bg-gray-100 rounded-xl">Out of stock</span>
          )}
        </div>
      </div>
    </div>
  );
}
