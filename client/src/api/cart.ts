import api from './axios';
import { Cart } from '../types';

export const cartApi = {
  get: () => api.get<{ cart: Cart }>('/cart').then((r) => r.data.cart),
  add: (bookId: string, quantity = 1) =>
    api.post<{ cart: Cart }>('/cart', { bookId, quantity }).then((r) => r.data.cart),
  update: (bookId: string, quantity: number) =>
    api.put<{ cart: Cart }>(`/cart/${bookId}`, { quantity }).then((r) => r.data.cart),
  remove: (bookId: string) =>
    api.delete<{ cart: Cart }>(`/cart/${bookId}`).then((r) => r.data.cart),
  clear: () => api.delete('/cart').then((r) => r.data),
};
