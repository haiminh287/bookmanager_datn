import { OrderStatus } from '../types';

// Nhan + mau cho tung trang thai don hang (giong Shopee)
export const ORDER_STATUS: Record<OrderStatus, { label: string; color: string; step: number }> = {
  pending: { label: 'Chờ xác nhận', color: 'bg-amber-100 text-amber-700', step: 0 },
  confirmed: { label: 'Đã xác nhận', color: 'bg-blue-100 text-blue-700', step: 1 },
  shipping: { label: 'Đang giao', color: 'bg-indigo-100 text-indigo-700', step: 2 },
  delivered: { label: 'Đã giao', color: 'bg-green-100 text-green-700', step: 3 },
  cancelled: { label: 'Đã hủy', color: 'bg-red-100 text-red-700', step: -1 },
};

// Cac buoc hien thi tren thanh tien trinh
export const STATUS_FLOW: OrderStatus[] = ['pending', 'confirmed', 'shipping', 'delivered'];

export const PAYMENT_LABEL: Record<string, string> = {
  cod: 'Thanh toán khi nhận (COD)',
  momo: 'Ví MoMo',
  vnpay: 'VNPay',
};
