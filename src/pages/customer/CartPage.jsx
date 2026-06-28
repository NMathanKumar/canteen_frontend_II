import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Trash2, ArrowRight, PackageOpen, Tag, Clock, ShoppingBag, Plus, Minus, X } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import CustomerLayout from '../../components/layout/CustomerLayout';
import Button from '../../components/ui/Button';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import { formatCurrency, cn } from '../../utils';
import toast from 'react-hot-toast';

const FOOD_PLACEHOLDER = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=120&h=120&fit=crop&auto=format';

export default function CartPage() {
  const { cart, loading, updateItem, removeItem, clearCart } = useCart();
  const navigate = useNavigate();
  const [removingId, setRemovingId] = useState(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [clearLoading, setClearLoading] = useState(false);
  const [coupon, setCoupon] = useState('');

  const handleRemove = async (foodId) => {
    setRemovingId(foodId);
    try { await removeItem(foodId); toast.success('Item removed'); }
    catch { toast.error('Could not remove item'); }
    finally { setRemovingId(null); }
  };

  const handleClear = async () => {
    setClearLoading(true);
    try { await clearCart(); toast.success('Cart cleared'); setConfirmClear(false); }
    catch { toast.error('Could not clear cart'); }
    finally { setClearLoading(false); }
  };

  const totalPrepTime = cart?.items?.reduce((max, i) => Math.max(max, i.preparationTime ?? 10), 0) ?? 0;

  if (loading) return (
    <CustomerLayout>
      <div className="flex justify-center py-20">
        <div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" />
      </div>
    </CustomerLayout>
  );

  if (!cart || !cart.items?.length) {
    return (
      <CustomerLayout>
        <div className="flex flex-col items-center justify-center py-24 text-center max-w-sm mx-auto">
          <div className="w-24 h-24 bg-brand-50 rounded-3xl flex items-center justify-center mb-5 shadow-inner">
            <PackageOpen className="w-12 h-12 text-brand-300" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Your cart is empty</h2>
          <p className="text-gray-400 text-sm mb-7 leading-relaxed">
            You haven't added anything yet. Browse the menu and find something delicious!
          </p>
          <Link
            to="/menu"
            className="inline-flex items-center gap-2 px-6 py-3 bg-brand-500 text-white font-semibold rounded-xl hover:bg-brand-600 transition-all shadow-sm active:scale-95"
          >
            <ShoppingBag className="w-4 h-4" /> Browse Menu
          </Link>
        </div>
      </CustomerLayout>
    );
  }

  return (
    <CustomerLayout>
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Your Cart</h1>
            <p className="text-sm text-gray-400 mt-0.5">{cart.items.length} item{cart.items.length !== 1 ? 's' : ''}</p>
          </div>
          <button
            onClick={() => setConfirmClear(true)}
            className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-red-500 hover:bg-red-50 rounded-xl transition-colors"
          >
            <Trash2 className="w-4 h-4" /> Clear all
          </button>
        </div>

        <div className="grid lg:grid-cols-5 gap-6">
          {/* Items list */}
          <div className="lg:col-span-3 space-y-3">
            {cart.items.map((item) => (
              <div
                key={item.foodId}
                className={cn(
                  'bg-white rounded-2xl border border-gray-100 p-4 flex gap-4 shadow-sm',
                  'hover:shadow-md transition-all duration-200 animate-fade-in',
                  removingId === item.foodId && 'opacity-50 pointer-events-none'
                )}
              >
                {/* Image */}
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden bg-gray-100 shrink-0">
                  <img
                    src={item.imageUrl || FOOD_PLACEHOLDER}
                    alt={item.name}
                    className="w-full h-full object-cover"
                    onError={(e) => { e.currentTarget.src = FOOD_PLACEHOLDER; }}
                    loading="lazy"
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-semibold text-gray-900 text-sm leading-tight line-clamp-1">{item.name}</h3>
                    <button
                      onClick={() => handleRemove(item.foodId)}
                      className="shrink-0 p-1 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                      aria-label="Remove"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="text-xs text-gray-400 mt-0.5 flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {item.preparationTime ?? 10} min
                  </p>

                  <div className="flex items-center justify-between mt-3">
                    {/* Qty stepper */}
                    <div className="flex items-center gap-2 bg-gray-50 rounded-xl p-1">
                      <button
                        onClick={() => item.quantity > 1 ? updateItem(item.foodId, item.quantity - 1) : handleRemove(item.foodId)}
                        className="w-7 h-7 flex items-center justify-center rounded-lg bg-white shadow-sm text-gray-600 hover:bg-brand-500 hover:text-white transition-all active:scale-90"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-5 text-center text-sm font-bold text-gray-900">{item.quantity}</span>
                      <button
                        onClick={() => updateItem(item.foodId, item.quantity + 1)}
                        className="w-7 h-7 flex items-center justify-center rounded-lg bg-brand-500 text-white hover:bg-brand-600 transition-all active:scale-90"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    {/* Line total */}
                    <div className="text-right">
                      <p className="font-bold text-gray-900 text-sm">{formatCurrency(item.lineTotal)}</p>
                      <p className="text-xs text-gray-400">{formatCurrency(item.price)} each</p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm sticky top-24 space-y-4">
              <h2 className="font-bold text-gray-900 text-base">Order Summary</h2>

              {/* Coupon — UI only */}
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
                  <input
                    value={coupon}
                    onChange={(e) => setCoupon(e.target.value)}
                    placeholder="Coupon code"
                    className="w-full pl-8 pr-3 py-2.5 text-xs rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-400 text-gray-700 bg-gray-50"
                  />
                </div>
                <button
                  onClick={() => toast('Coupons coming soon!', { icon: '🎟️' })}
                  className="px-3 py-2.5 bg-brand-50 text-brand-700 text-xs font-semibold rounded-xl hover:bg-brand-100 transition-colors border border-brand-100"
                >
                  Apply
                </button>
              </div>

              {/* Price breakdown */}
              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between text-gray-500">
                  <span>Subtotal ({cart.items.length} items)</span>
                  <span>{formatCurrency(cart.subtotal)}</span>
                </div>
                <div className="flex justify-between text-gray-500">
                  <span>GST ({cart.taxPercentage ?? 5}%)</span>
                  <span>{formatCurrency(cart.tax)}</span>
                </div>
                <div className="flex justify-between text-green-600 text-xs font-medium">
                  <span>Discount</span>
                  <span>— ₹0.00</span>
                </div>
              </div>

              <div className="border-t border-dashed border-gray-100 pt-3 flex justify-between font-bold text-gray-900 text-base">
                <span>Total</span>
                <span className="text-brand-600">{formatCurrency(cart.totalAmount)}</span>
              </div>

              {/* Est. prep time */}
              <div className="flex items-center gap-2 px-3 py-2.5 bg-brand-50 rounded-xl">
                <Clock className="w-4 h-4 text-brand-600 shrink-0" />
                <div>
                  <p className="text-xs font-semibold text-brand-700">Est. preparation time</p>
                  <p className="text-xs text-brand-500">~{totalPrepTime} minutes</p>
                </div>
              </div>

              <Button
                className="w-full"
                size="lg"
                onClick={() => navigate('/checkout')}
              >
                Proceed to Checkout <ArrowRight className="w-4 h-4" />
              </Button>

              <Link
                to="/menu"
                className="flex items-center justify-center gap-1.5 text-xs text-gray-400 hover:text-brand-600 transition-colors py-1"
              >
                ← Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmClear}
        onClose={() => setConfirmClear(false)}
        onConfirm={handleClear}
        loading={clearLoading}
        title="Clear Cart"
        message="Remove all items from your cart?"
        confirmLabel="Clear Cart"
      />
    </CustomerLayout>
  );
}
