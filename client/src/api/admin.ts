import api from './axios';
import { Book, Order, Review, Coupon, Stats, Customer } from '../types';

export const adminApi = {
  stats: () => api.get<Stats>('/admin/stats').then((r) => r.data),

  // Sach
  createBook: (data: Partial<Book>) =>
    api.post<{ book: Book }>('/admin/books', data).then((r) => r.data.book),
  updateBook: (id: string, data: Partial<Book>) =>
    api.put<{ book: Book }>(`/admin/books/${id}`, data).then((r) => r.data.book),
  deleteBook: (id: string) => api.delete(`/admin/books/${id}`).then((r) => r.data),

  // The loai
  createCategory: (name: string) =>
    api.post('/admin/categories', { name }).then((r) => r.data),
  updateCategory: (id: string, name: string) =>
    api.put(`/admin/categories/${id}`, { name }).then((r) => r.data),
  deleteCategory: (id: string) => api.delete(`/admin/categories/${id}`).then((r) => r.data),

  // Don hang
  orders: (params: { status?: string; search?: string }) =>
    api.get<{ orders: Order[] }>('/admin/orders', { params }).then((r) => r.data.orders),
  setOrderStatus: (id: string, status: string) =>
    api.put<{ order: Order }>(`/admin/orders/${id}/status`, { status }).then((r) => r.data.order),

  // Khach hang
  customers: () =>
    api.get<{ customers: Customer[] }>('/admin/customers').then((r) => r.data.customers),
  setRole: (id: string, role: string) =>
    api.put(`/admin/customers/${id}/role`, { role }).then((r) => r.data),
  createCustomer: (data: { name: string; email: string; password: string; role?: string }) =>
    api.post('/admin/customers', data).then((r) => r.data),
  banCustomer: (id: string, banned: boolean) =>
    api.put(`/admin/customers/${id}/ban`, { banned }).then((r) => r.data),
  deleteCustomer: (id: string) => api.delete(`/admin/customers/${id}`).then((r) => r.data),

  // Danh gia
  reviews: () => api.get<{ reviews: Review[] }>('/admin/reviews').then((r) => r.data.reviews),
  deleteReview: (id: string) => api.delete(`/admin/reviews/${id}`).then((r) => r.data),

  // Coupon
  coupons: () => api.get<{ coupons: Coupon[] }>('/admin/coupons').then((r) => r.data.coupons),
  createCoupon: (data: Partial<Coupon>) =>
    api.post<{ coupon: Coupon }>('/admin/coupons', data).then((r) => r.data.coupon),
  updateCoupon: (id: string, data: Partial<Coupon>) =>
    api.put<{ coupon: Coupon }>(`/admin/coupons/${id}`, data).then((r) => r.data.coupon),
  deleteCoupon: (id: string) => api.delete(`/admin/coupons/${id}`).then((r) => r.data),
};
