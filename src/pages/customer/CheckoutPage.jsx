import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { CreditCard, Wallet, Smartphone, Banknote, CheckCircle2, ArrowLeft, Clock, MapPin } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { orderApi, paymentApi } from '../../api';
import CustomerLayout from '../../components/layout/CustomerLayout';
import Button from '../../components/ui/Button';
import { formatCurrency, cn } from '../../utils';
import toast from 'react-hot-toast';

const PAYMENT_METHODS = [
  { id: 'UPI',    label: 'UPI',         icon: Smartphone,   desc: 'GPay, PhonePe, Paytm',     color: 'bg-blue-50 text-blue-600'    },
  { id: 'CARD',   label: 'Card',        icon: CreditCard,   desc: 'Credit / Debit card',       color: 'bg-purple-50 text-purple-600' },
  { id: 'WALLET', label: 'Wallet',      icon: Wallet,       desc: 'Digital wallet balance',    color: 'bg-green-50 text-green-600'  },
  { id: 'CASH',   label: 'Cash',        icon: Banknote,     desc: 'Pay at counter on pickup',  color: 'bg-yellow-50 text-yellow-600' },
  { id: 'DUMMY',  label: 'Test Pay',    icon: CheckCircle2, desc: 'Instant simulated payment', color: 'bg-gray-50 text-gray-600'    },
];

// ── Success overlay ────────────────────────────────────────────────────────
function SuccessOverlay({ orderId, onTrack, onMenu }) {
  return (
    <div className="fixed inset-0 z-50 bg-white flex flex-col items-center justify-center p-6 animate-fade-in">
      {/* Animated checkmark */}
      <div className="relative mb-6">
        <div className="w-24 h-24 rounded-full bg-green-100 flex items-center justify-center animate-bounce">
          <CheckCircle2 className="w-12 h-12 text-green-500" />
        </div>
        <span className="absolute -top-2 -right-2 text-2xl animate-spin">🎉</span>
      </div>

      <h1 className="text-2xl font-black text-gray-900 mb-2">Order Placed!</h1>
      <p className="text-gray-500 text-sm mb-1">Your food is on its way to the kitchen.</p>
      <p className="text-xs text-gray-400 font-mono mb-8 bg-gray-50 px-3 py-1.5 rounded-lg">{orderId}</p>

      <div className="flex flex-col sm:flex-row gap-3 w-full max-w-xs">
        <button
          onClick={onTrack}
          className="flex-1 flex items-center justify-center gap-2 px-5 py-3 bg-brand-500 hover:bg-brand-600 text-white font-semibold rounded-xl transition-all shadow-sm"
        >
          <Clock className="w-4 h-4" /> Track Order
        </button>
        <button
          onClick={onMenu}
          className="flex-1 flex items-center justify-center gap-2 px-5 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-xl transition-all"
        >
          Order More
        </button>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  const { cart, fetchCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [paymentMethod, setPaymentMethod] = useState('DUMMY');
  const [loading, setLoading] = useState(false);
  const [placedOrderId, setPlacedOrderId] = useState(null);

  if (!cart || !cart.items?.length) {
    navigate('/menu');
    return null;
  }

  const handleCheckout = async () => {
    setLoading(true);
    try {
      const { data: orderData } = await orderApi.place({});
      const orderId = orderData.data.orderId;
      const { data: payData } = await paymentApi.create(orderId, paymentMethod);
      await paymentApi.confirm(payData.data.paymentId);
      await fetchCart();
      setPlacedOrderId(orderId);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Checkout failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (placedOrderId) {
    return (
      <SuccessOverlay
        orderId={placedOrderId}
        onTrack={() => navigate(`/orders/${placedOrderId}`)}
        onMenu={() => navigate('/menu')}
      />
    );
  }

  const totalPrepTime = cart.items.reduce((max, i) => Math.max(max, i.preparationTime ?? 10), 0);

  return (
    <CustomerLayout>
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <Link to="/cart" className="p-2 hover:bg-gray-100 rounded-xl transition-colors text-gray-500">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Checkout</h1>
            <p className="text-sm text-gray-400">Review and confirm your order</p>
          </div>
        </div>

        {/* Progress steps */}
        <div className="flex items-center gap-2 mb-8">
          {['Cart', 'Checkout', 'Confirmation'].map((step, i) => (
            <div key={step} className="flex items-center gap-2 flex-1">
              <div className={cn(
                'w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0',
                i < 2 ? 'bg-brand-500 text-white' : 'bg-gray-100 text-gray-400'
              )}>
                {i < 1 ? '✓' : i + 1}
              </div>
              <span className={cn('text-xs font-medium', i === 1 ? 'text-brand-600' : i < 1 ? 'text-gray-500' : 'text-gray-300')}>
                {step}
              </span>
              {i < 2 && <div className={cn('flex-1 h-px', i < 1 ? 'bg-brand-500' : 'bg-gray-200')} />}
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-5 gap-6">
          {/* Left — payment + details */}
          <div className="lg:col-span-3 space-y-5">
            {/* Customer info — read-only */}
            <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
              <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-brand-500" /> Pickup Details
              </h2>
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                <div className="w-9 h-9 bg-brand-100 rounded-xl flex items-center justify-center shrink-0">
                  <span className="text-sm font-bold text-brand-600">{user?.name?.[0]?.toUpperCase()}</span>
                </div>
                <div>
                  <p className="font-medium text-gray-900 text-sm">{user?.name}</p>
                  <p className="text-xs text-gray-400">{user?.email}</p>
                </div>
              </div>
              <p className="text-xs text-gray-400 mt-3 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-brand-400" />
                Estimated preparation: ~{totalPrepTime} minutes
              </p>
            </div>

            {/* Payment method */}
            <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
              <h2 className="font-semibold text-gray-900 mb-4">Payment Method</h2>
              <div className="space-y-2">
                {PAYMENT_METHODS.map(({ id, label, icon: Icon, desc, color }) => (
                  <button
                    key={id}
                    onClick={() => setPaymentMethod(id)}
                    className={cn(
                      'w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-all text-left',
                      paymentMethod === id
                        ? 'border-brand-500 bg-brand-50/60'
                        : 'border-gray-100 hover:border-gray-200 hover:bg-gray-50'
                    )}
                  >
                    <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center shrink-0', color)}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900 text-sm">{label}</p>
                      <p className="text-xs text-gray-400">{desc}</p>
                    </div>
                    <div className={cn(
                      'w-5 h-5 rounded-full border-2 transition-all flex items-center justify-center shrink-0',
                      paymentMethod === id ? 'border-brand-500 bg-brand-500' : 'border-gray-300'
                    )}>
                      {paymentMethod === id && <span className="w-2 h-2 bg-white rounded-full" />}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right — order summary */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm sticky top-24">
              <h2 className="font-semibold text-gray-900 mb-4">Order Summary</h2>

              {/* Items */}
              <div className="space-y-2.5 mb-4 max-h-52 overflow-y-auto pr-1">
                {cart.items.map((item) => (
                  <div key={item.foodId} className="flex items-center gap-2.5 text-sm">
                    <span className="w-5 h-5 bg-brand-50 text-brand-600 text-xs font-bold rounded-md flex items-center justify-center shrink-0">
                      {item.quantity}
                    </span>
                    <span className="text-gray-700 flex-1 truncate">{item.name}</span>
                    <span className="font-semibold text-gray-900 shrink-0">{formatCurrency(item.lineTotal)}</span>
                  </div>
                ))}
              </div>

              <div className="border-t border-dashed border-gray-100 pt-3 space-y-2 text-sm">
                <div className="flex justify-between text-gray-500">
                  <span>Subtotal</span>
                  <span>{formatCurrency(cart.subtotal)}</span>
                </div>
                <div className="flex justify-between text-gray-500">
                  <span>GST ({cart.taxPercentage ?? 5}%)</span>
                  <span>{formatCurrency(cart.tax)}</span>
                </div>
                <div className="flex justify-between font-black text-gray-900 text-base pt-1 border-t border-gray-100">
                  <span>Total</span>
                  <span className="text-brand-600">{formatCurrency(cart.totalAmount)}</span>
                </div>
              </div>

              <Button
                className="w-full mt-5"
                size="lg"
                loading={loading}
                onClick={handleCheckout}
              >
                {loading ? 'Placing order…' : `Pay ${formatCurrency(cart.totalAmount)}`}
              </Button>

              <p className="text-xs text-gray-400 text-center mt-3 flex items-center justify-center gap-1">
                🔒 Secure checkout — dummy payment gateway
              </p>
            </div>
          </div>
        </div>
      </div>
    </CustomerLayout>
  );
}
