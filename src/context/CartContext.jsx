import { createContext, useContext, useEffect, useState } from 'react';
import { cartApi } from '../api';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchCart = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const { data } = await cartApi.get();
      setCart(data.data);
    } catch {
      setCart(null);
    } finally {
      setLoading(false);
    }
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { fetchCart(); }, [user?.userId]);

  const addItem = async (foodId, quantity = 1) => {
    const { data } = await cartApi.addItem(foodId, quantity);
    setCart(data.data);
    return data.data;
  };

  const updateItem = async (foodId, quantity) => {
    const { data } = await cartApi.updateItem(foodId, quantity);
    setCart(data.data);
  };

  const removeItem = async (foodId) => {
    const { data } = await cartApi.removeItem(foodId);
    setCart(data.data);
  };

  const clearCart = async () => {
    await cartApi.clear();
    setCart(null);
  };

  const itemCount = cart?.items?.reduce((s, i) => s + i.quantity, 0) ?? 0;

  return (
    <CartContext.Provider value={{ cart, loading, fetchCart, addItem, updateItem, removeItem, clearCart, itemCount }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
