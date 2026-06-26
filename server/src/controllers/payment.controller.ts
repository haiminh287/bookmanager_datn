import { Request, Response } from 'express';
import crypto from 'crypto';
import { Order } from '../models/Order';
import { Book } from '../models/Book';
import { asyncHandler } from '../utils/asyncHandler';
import { AuthRequest } from '../middleware/auth.middleware';
import { env } from '../config/env';
import { emitToUser } from '../socket';

// Khi thanh toan thanh cong: danh dau paid + xac nhan don + tang so da ban
const markPaid = async (orderId: string) => {
  const order = await Order.findById(orderId);
  if (!order || order.paymentStatus === 'paid') return order;
  order.paymentStatus = 'paid';
  if (order.status === 'pending') {
    order.status = 'confirmed';
    order.statusHistory.push({ status: 'confirmed', at: new Date() });
  }
  // Cong soldCount mot lan duy nhat
  if (!order.counted) {
    order.counted = true;
    for (const item of order.items) {
      await Book.updateOne({ _id: item.book }, { $inc: { soldCount: item.quantity } });
    }
  }
  await order.save();
  // Day cap nhat real-time (don da thanh toan / xac nhan)
  emitToUser(order.user.toString(), 'order:update', order);
  return order;
};

// Tao URL VNPay sandbox (chi khi da cau hinh key)
const buildVnpayUrl = (order: { code: string; total: number }, ip: string): string => {
  const tmnCode = env.VNP_TMN_CODE;
  const secret = env.VNP_HASH_SECRET;
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  const createDate = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}${pad(
    now.getHours()
  )}${pad(now.getMinutes())}${pad(now.getSeconds())}`;

  const params: Record<string, string> = {
    vnp_Version: '2.1.0',
    vnp_Command: 'pay',
    vnp_TmnCode: tmnCode,
    vnp_Amount: String(order.total * 100),
    vnp_CurrCode: 'VND',
    vnp_TxnRef: order.code,
    vnp_OrderInfo: `Thanh toan don ${order.code}`,
    vnp_OrderType: 'other',
    vnp_Locale: 'vn',
    vnp_ReturnUrl: `${env.SERVER_URL}/api/payment/vnpay/return`,
    vnp_IpAddr: ip,
    vnp_CreateDate: createDate,
  };

  const sorted = Object.keys(params)
    .sort()
    .reduce<Record<string, string>>((acc, k) => ((acc[k] = params[k]), acc), {});
  const signData = new URLSearchParams(sorted).toString();
  const secureHash = crypto.createHmac('sha512', secret).update(signData).digest('hex');
  return `${env.VNP_URL}?${signData}&vnp_SecureHash=${secureHash}`;
};

// POST /api/payment/create  { orderId }
// Tra ve { payUrl, mode } ; mode='real' neu da cau hinh cong, nguoc lai 'simulate'
export const createPayment = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { orderId } = req.body as { orderId?: string };
  const order = await Order.findOne({ _id: orderId, user: req.user!.id });
  if (!order) return res.status(404).json({ message: 'Khong tim thay don hang' });
  if (order.paymentStatus === 'paid')
    return res.status(400).json({ message: 'Don hang da thanh toan' });
  if (order.paymentMethod === 'cod')
    return res.status(400).json({ message: 'Don COD khong can thanh toan online' });

  // VNPay that neu da co key
  if (order.paymentMethod === 'vnpay' && env.VNP_TMN_CODE && env.VNP_HASH_SECRET) {
    const ip = (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || '127.0.0.1';
    return res.json({ mode: 'real', payUrl: buildVnpayUrl(order, ip) });
  }

  // Che do gia lap (chua co key MoMo/VNPay): chuyen sang trang mo phong tren frontend
  const payUrl = `${env.CLIENT_URL}/payment/simulate?orderId=${order.id}&method=${order.paymentMethod}&amount=${order.total}`;
  res.json({ mode: 'simulate', payUrl });
});

// POST /api/payment/simulate/confirm  { orderId, success }  (che do test)
export const confirmSimulated = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { orderId, success } = req.body as { orderId?: string; success?: boolean };
  const order = await Order.findOne({ _id: orderId, user: req.user!.id });
  if (!order) return res.status(404).json({ message: 'Khong tim thay don hang' });

  if (success) {
    await markPaid(order.id);
    return res.json({ message: 'Thanh toan thanh cong', paid: true });
  }
  res.json({ message: 'Da huy thanh toan', paid: false });
});

// GET /api/payment/vnpay/return  (VNPay redirect ve)
export const vnpayReturn = asyncHandler(async (req: Request, res: Response) => {
  const query = { ...req.query } as Record<string, string>;
  const secureHash = query.vnp_SecureHash;
  delete query.vnp_SecureHash;
  delete query.vnp_SecureHashType;

  const sorted = Object.keys(query)
    .sort()
    .reduce<Record<string, string>>((acc, k) => ((acc[k] = query[k]), acc), {});
  const signData = new URLSearchParams(sorted).toString();
  const signed = crypto
    .createHmac('sha512', env.VNP_HASH_SECRET)
    .update(signData)
    .digest('hex');

  const valid = signed === secureHash && query.vnp_ResponseCode === '00';
  if (valid) {
    const order = await Order.findOne({ code: query.vnp_TxnRef });
    if (order) await markPaid(order.id);
    return res.redirect(`${env.CLIENT_URL}/orders?payment=success`);
  }
  res.redirect(`${env.CLIENT_URL}/orders?payment=failed`);
});
