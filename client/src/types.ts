export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  phone: string;
  address: string;
  role: 'user' | 'admin';
  authProvider: 'local' | 'google';
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface Book {
  _id: string;
  title: string;
  author: string;
  description: string;
  image: string;
  category: string;
  price: number;
  discount: number;
  rating: number;
  ratingCount: number;
  soldCount: number;
}

export interface BookListResponse {
  books: Book[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface Category {
  _id: string;
  name: string;
  slug: string;
  bookCount: number;
}

export interface CartItem {
  book: Book;
  quantity: number;
}

export interface Cart {
  _id?: string;
  items: CartItem[];
}

export type OrderStatus = 'pending' | 'confirmed' | 'shipping' | 'delivered' | 'cancelled';
export type PaymentMethod = 'cod' | 'momo' | 'vnpay';

export interface OrderItem {
  book: string;
  title: string;
  image: string;
  price: number;
  quantity: number;
  reviewed: boolean;
}

export interface Order {
  _id: string;
  code: string;
  items: OrderItem[];
  shipping: { name: string; phone: string; address: string; note?: string };
  subtotal: number;
  discount: number;
  couponCode?: string;
  shippingFee: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: 'unpaid' | 'paid';
  status: OrderStatus;
  statusHistory: { status: OrderStatus; at: string }[];
  cancelReason?: string;
  user?: { _id: string; name: string; email: string };
  createdAt: string;
}

export interface Review {
  _id: string;
  rating: number;
  comment: string;
  createdAt: string;
  user: { _id: string; name: string; avatar: string };
  book?: { _id: string; title: string };
}

export interface Coupon {
  _id: string;
  code: string;
  type: 'percent' | 'fixed';
  value: number;
  minOrder: number;
  maxDiscount: number;
  usageLimit: number;
  usedCount: number;
  expiresAt?: string;
  active: boolean;
}

export interface Stats {
  totalBooks: number;
  totalCustomers: number;
  totalOrders: number;
  revenue: number;
  deliveredOrders: number;
  statusCount: Record<string, number>;
  topBooks: (Book & { soldCount: number })[];
  recentOrders: Order[];
  daily: { _id: string; revenue: number }[];
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  avatar: string;
  banned: boolean;
  createdAt: string;
  orders: number;
  spent: number;
}
