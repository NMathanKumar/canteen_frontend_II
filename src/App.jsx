import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { ProtectedRoute, AdminRoute, GuestRoute } from './components/layout/ProtectedRoute';
import { PageSpinner } from './components/ui/Spinner';

// Auth (small, eager)
import LoginPage    from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import NotFoundPage from './pages/NotFoundPage';

// Customer (lazy)
const CustomerDashboard = lazy(() => import('./pages/customer/CustomerDashboard'));
const MenuPage          = lazy(() => import('./pages/customer/MenuPage'));
const CartPage          = lazy(() => import('./pages/customer/CartPage'));
const CheckoutPage      = lazy(() => import('./pages/customer/CheckoutPage'));
const OrdersPage        = lazy(() => import('./pages/customer/OrdersPage'));
const OrderDetailPage   = lazy(() => import('./pages/customer/OrderDetailPage'));

// Admin (lazy)
const AdminDashboard  = lazy(() => import('./pages/admin/AdminDashboard'));
const AdminMenuPage   = lazy(() => import('./pages/admin/AdminMenuPage'));
const AdminOrdersPage = lazy(() => import('./pages/admin/AdminOrdersPage'));

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                borderRadius: '12px',
                fontFamily: 'Inter, system-ui, sans-serif',
                fontSize: '14px',
                boxShadow: '0 4px 24px rgba(0,0,0,0.08)',
              },
            }}
          />
          <Suspense fallback={<PageSpinner />}>
            <Routes>
              {/* Guest-only */}
              <Route path="/login"    element={<GuestRoute><LoginPage /></GuestRoute>} />
              <Route path="/register" element={<GuestRoute><RegisterPage /></GuestRoute>} />

              {/* Customer */}
              <Route path="/dashboard"  element={<ProtectedRoute><CustomerDashboard /></ProtectedRoute>} />
              <Route path="/menu"       element={<ProtectedRoute><MenuPage /></ProtectedRoute>} />
              <Route path="/cart"       element={<ProtectedRoute><CartPage /></ProtectedRoute>} />
              <Route path="/checkout"   element={<ProtectedRoute><CheckoutPage /></ProtectedRoute>} />
              <Route path="/orders"     element={<ProtectedRoute><OrdersPage /></ProtectedRoute>} />
              <Route path="/orders/:id" element={<ProtectedRoute><OrderDetailPage /></ProtectedRoute>} />

              {/* Admin */}
              <Route path="/admin"        element={<AdminRoute><AdminDashboard /></AdminRoute>} />
              <Route path="/admin/menu"   element={<AdminRoute><AdminMenuPage /></AdminRoute>} />
              <Route path="/admin/orders" element={<AdminRoute><AdminOrdersPage /></AdminRoute>} />

              {/* Root */}
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
