import { ChefHat } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="border-t border-gray-100 bg-white mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-7 h-7 bg-gradient-to-br from-brand-500 to-brand-600 rounded-lg flex items-center justify-center">
              <ChefHat className="w-4 h-4 text-white" />
            </div>
            <span className="font-semibold text-gray-700 text-sm">
              Canteen<span className="text-brand-500">.</span>
            </span>
          </Link>

          <nav className="flex items-center gap-6 text-sm text-gray-500">
            <Link to="/menu" className="hover:text-brand-600 transition-colors">Menu</Link>
            <Link to="/orders" className="hover:text-brand-600 transition-colors">Orders</Link>
            <Link to="/cart" className="hover:text-brand-600 transition-colors">Cart</Link>
          </nav>

          <p className="text-xs text-gray-400">
            © {new Date().getFullYear()} Canteen. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
