import { Response } from 'express';
import { Order } from '../models/Order';
import { Cart } from '../models/Cart';
import { Coupon } from '../models/Coupon';
import { IBook } from '../models/Book';
import { asyncHandler } from '../utils/asyncHandler';
import { AuthRequest } from '../middleware/auth.middleware';
import { validateCoupon } from './coupon.controller';
import { finalPrice, genOrderCode } from '../utils/helpers';
import { emitToUser } from '../socket';

const FREE_SHIP_THRESHOLD = 300000;
const SHIPPING_FEE = 30000;

// POST /api/orders
// body: { shipping:{name,phone,address,note}, couponCode?, paymentMethod }
export const createOrder = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { shipping, couponCode, paymentMethod = 'cod' } = req.body as {
    shipping?: { name: string; phone: string; address: string; note?: string };
    couponCode?: string;
    paymentMethod?: 'cod' | 'momo' | 'vnpay';
  };

  if (!shipping?.name || !shipping?.phone || !shipping?.address) {
    return res.status(400).json({ message: 'Vui long dien day du ten, sdt, dia chi' });
  }

  const cart = await Cart.findOne({ user: req.user!.id }).populate('items.book');
  const items = cart?.items.filter((i) => i.book) || [];
  if (items.length === 0) return res.status(400).json({ message: 'Gio hang dang trong' });

  // Snapshot item theo gia tai thoi diem mua
  const orderItems = items.map((i) => {
    const book = i.book as unknown as IBook;
    return {
      book: book._id,
      title: book.title,
      image: book.image,
      price: finalPrice(book.price, book.discount),
      quantity: i.quantity,
      reviewed: false,
    };
  });

  const subtotal = orderItems.reduce((s, i) => s + i.price * i.quantity, 0);

  // Ap dung coupon (neu co)
  let discount = 0;
  let appliedCode: string | undefined;
  if (couponCode) {
    const result = await validateCoupon(couponCode, subtotal);
    if (!result.ok) return res.status(400).json({ message: result.message });
    discount = result.discount;
    appliedCode = result.coupon.code;
  }

  const shippingFee = subtotal >= FREE_SHIP_THRESHOLD ? 0 : SHIPPING_FEE;
  const total = subtotal - discount + shippingFee;

  const order = await Order.create({
    user: req.user!.id,
    code: genOrderCode(),
    items: orderItems,
    shipping,
    subtotal,
    discount,
    couponCode: appliedCode,
    shippingFee,
    total,
    paymentMethod,
    paymentStatus: 'unpaid',
    status: 'pending',
    statusHistory: [{ status: 'pending', at: new Date() }],
  });

  // Tang luot dung coupon
  if (appliedCode) await Coupon.updateOne({ code: appliedCode }, { $inc: { usedCount: 1 } });

  // Xoa gio hang
  await Cart.updateOne({ user: req.user!.id }, { items: [] });

  res.status(201).json({ order });
});

// GET /api/orders?status=
export const getMyOrders = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { status } = req.query as { status?: string };
  const filter: Record<string, unknown> = { user: req.user!.id };
  if (status && status !== 'all') filter.status = status;
  const orders = await Order.find(filter).sort({ createdAt: -1 });
  res.json({ orders });
});

// GET /api/orders/:id
export const getMyOrder = asyncHandler(async (req: AuthRequest, res: Response) => {
  const order = await Order.findOne({ _id: req.params.id, user: req.user!.id });
  if (!order) return res.status(404).json({ message: 'Khong tim thay don hang' });
  res.json({ order });
});

// PUT /api/orders/:id/cancel  { reason }
export const cancelOrder = asyncHandler(async (req: AuthRequest, res: Response) => {
  const order = await Order.findOne({ _id: req.params.id, user: req.user!.id });
  if (!order) return res.status(404).json({ message: 'Khong tim thay don hang' });

  // Chi huy duoc khi chua giao
  if (!['pending', 'confirmed'].includes(order.status)) {
    return res.status(400).json({ message: 'Don hang da giao/dang giao, khong the huy' });
  }

  order.status = 'cancelled';
  order.cancelReason = (req.body?.reason as string) || 'Nguoi dung huy';
  order.statusHistory.push({ status: 'cancelled', at: new Date() });
  await order.save();
  emitToUser(order.user.toString(), 'order:update', order);
  res.json({ order });
});
