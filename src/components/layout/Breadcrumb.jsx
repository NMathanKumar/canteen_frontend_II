import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

// Map path segments to human-readable labels
const LABELS = {
  menu: 'Menu',
  cart: 'Cart',
  checkout: 'Checkout',
  orders: 'Orders',
  admin: 'Admin',
  dashboard: 'Dashboard',
};

export default function Breadcrumb({ extra }) {
  const { pathname } = useLocation();
  const segments = pathname.split('/').filter(Boolean);

  if (segments.length === 0) return null;

  const crumbs = segments.map((seg, idx) => {
    const path = '/' + segments.slice(0, idx + 1).join('/');
    // Use extra label for dynamic segments like order IDs
    const label = LABELS[seg] ?? (extra?.[seg] || (seg.includes('_') ? seg.slice(0, 20) + '…' : seg));
    const isLast = idx === segments.length - 1;
    return { path, label, isLast };
  });

  return (
    <nav className="flex items-center gap-1 text-sm mb-6" aria-label="Breadcrumb">
      <Link to="/" className="text-gray-400 hover:text-brand-600 transition-colors">
        <Home className="w-3.5 h-3.5" />
      </Link>
      {crumbs.map(({ path, label, isLast }) => (
        <span key={path} className="flex items-center gap-1">
          <ChevronRight className="w-3.5 h-3.5 text-gray-300" />
          {isLast ? (
            <span className="text-gray-700 font-medium">{label}</span>
          ) : (
            <Link to={path} className="text-gray-400 hover:text-brand-600 transition-colors">{label}</Link>
          )}
        </span>
      ))}
    </nav>
  );
}
