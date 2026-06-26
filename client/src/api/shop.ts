import api from './axios';
import { Order, Review, Category, Book } from '../types';

export const categoryApi = {
  list: () => api.get<{ categories: Category[] }>('/categories').then((r) => r.data.categories),
};

export const couponApi = {
  validate: (code: string, subtotal: number) =>
    api
      .post<{ code: string; discount: number }>('/coupons/validate', { code, subtotal })
      .then((r) => r.data),
};

export const orderApi = {
  create: (data: {
    shipping: { name: string; phone: string; address: string; note?: string };
    couponCode?: string;
    paymentMethod: string;
  }) => api.post<{ order: Order }>('/orders', data).then((r) => r.data.order),
  list: (status?: string) =>
    api.get<{ orders: Order[] }>('/orders', { params: { status } }).then((r) => r.data.orders),
  get: (id: string) => api.get<{ order: Order }>(`/orders/${id}`).then((r) => r.data.order),
  cancel: (id: string, reason: string) =>
    api.put<{ order: Order }>(`/orders/${id}/cancel`, { reason }).then((r) => r.data.order),
};

export const paymentApi = {
  create: (orderId: string) =>
    api
      .post<{ mode: string; payUrl: string }>('/payment/create', { orderId })
      .then((r) => r.data),
  confirmSimulated: (orderId: string, success: boolean) =>
    api.post<{ paid: boolean }>('/payment/simulate/confirm', { orderId, success }).then((r) => r.data),
};

export const reviewApi = {
  byBook: (bookId: string) =>
    api.get<{ reviews: Review[] }>(`/reviews/book/${bookId}`).then((r) => r.data.reviews),
  canReview: (bookId: string) =>
    api
      .get<{ canReview: boolean; orderId: string | null }>(`/reviews/can-review/${bookId}`)
      .then((r) => r.data),
  create: (data: { orderId: string; bookId: string; rating: number; comment: string }) =>
    api.post('/reviews', data).then((r) => r.data),
};

export const favoriteApi = {
  list: () => api.get<{ books: Book[] }>('/favorites').then((r) => r.data.books),
  ids: () => api.get<{ ids: string[] }>('/favorites/ids').then((r) => r.data.ids),
  toggle: (bookId: string) =>
    api.post<{ favorited: boolean }>(`/favorites/${bookId}`).then((r) => r.data.favorited),
};
