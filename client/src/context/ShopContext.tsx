import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from 'react';
import toast from 'react-hot-toast';
import { cartApi } from '../api/cart';
import { favoriteApi } from '../api/shop';
import { useAuth } from './AuthContext';

interface ShopContextType {
  cartCount: number;
  favoriteIds: Set<string>;
  refreshCart: () => Promise<void>;
  addToCart: (bookId: string, quantity?: number) => Promise<void>;
  toggleFavorite: (bookId: string) => Promise<void>;
}

const ShopContext = createContext<ShopContextType | undefined>(undefined);

export const ShopProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth();
  const [cartCount, setCartCount] = useState(0);
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set());

  const refreshCart = useCallback(async () => {
    if (!user) return setCartCount(0);
    try {
      const cart = await cartApi.get();
      setCartCount(cart.items.reduce((s, i) => s + i.quantity, 0));
    } catch {
      /* ignore */
    }
  }, [user]);

  const refreshFavorites = useCallback(async () => {
    if (!user) return setFavoriteIds(new Set());
    try {
      const ids = await favoriteApi.ids();
      setFavoriteIds(new Set(ids));
    } catch {
      /* ignore */
    }
  }, [user]);

  useEffect(() => {
    refreshCart();
    refreshFavorites();
  }, [refreshCart, refreshFavorites]);

  const addToCart = async (bookId: string, quantity = 1) => {
    if (!user) {
      toast.error('Vui long dang nhap de mua hang');
      return;
    }
    const cart = await cartApi.add(bookId, quantity);
    setCartCount(cart.items.reduce((s, i) => s + i.quantity, 0));
    toast.success('Da them vao gio hang');
  };

  const toggleFavorite = async (bookId: string) => {
    if (!user) {
      toast.error('Vui long dang nhap');
      return;
    }
    const favorited = await favoriteApi.toggle(bookId);
    setFavoriteIds((prev) => {
      const next = new Set(prev);
      if (favorited) next.add(bookId);
      else next.delete(bookId);
      return next;
    });
    toast.success(favorited ? 'Da them vao yeu thich' : 'Da bo yeu thich');
  };

  return (
    <ShopContext.Provider
      value={{ cartCount, favoriteIds, refreshCart, addToCart, toggleFavorite }}
    >
      {children}
    </ShopContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useShop = () => {
  const ctx = useContext(ShopContext);
  if (!ctx) throw new Error('useShop phai dung trong ShopProvider');
  return ctx;
};
