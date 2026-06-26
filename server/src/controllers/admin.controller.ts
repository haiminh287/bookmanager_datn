import { Request, Response } from 'express';
import { Book } from '../models/Book';
import { Order, OrderStatus } from '../models/Order';
// OrderStatus dung trong adminUpdateOrderStatus
import { User } from '../models/User';
import { Review } from '../models/Review';
import { Coupon } from '../models/Coupon';
import { asyncHandler } from '../utils/asyncHandler';
import { AuthRequest } from '../middleware/auth.middleware';
import { emitToUser } from '../socket';

/* ----------------------------- SACH ----------------------------- */

// POST /api/admin/books
export const createBook = asyncHandler(async (req: Request, res: Response) => {
  const book = await Book.create(req.body);
  res.status(201).json({ book });
});

// PUT /api/admin/books/:id
export const updateBook = asyncHandler(async (req: Request, res: Response) => {
  const book = await Book.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!book) return res.status(404).json({ message: 'Khong tim thay sach' });
  res.json({ book });
});

// DELETE /api/admin/books/:id
export const deleteBook = asyncHandler(async (req: Request, res: Response) => {
  const book = await Book.findByIdAndDelete(req.params.id);
  if (!book) return res.status(404).json({ message: 'Khong tim thay sach' });
  res.json({ message: 'Da xoa sach' });
});

/* ----------------------------- DON HANG ----------------------------- */

// GET /api/admin/orders?status=&search=
export const adminGetOrders = asyncHandler(async (req: Request, res: Response) => {
  const { status, search } = req.query as { status?: string; search?: string };
  const filter: Record<string, unknown> = {};
  if (status && status !== 'all') filter.status = status;
  if (search) filter.code = { $regex: search, $options: 'i' };
  const orders = await Order.find(filter)
    .populate('user', 'name email')
    .sort({ createdAt: -1 })
    .limit(200);
  res.json({ orders });
});

// PUT /api/admin/orders/:id/status  { status }
export const adminUpdateOrderStatus = asyncHandler(async (req: Request, res: Response) => {
  const { status } = req.body as { status?: OrderStatus };
  if (!status || !['pending', 'confirmed', 'shipping', 'delivered', 'cancelled'].includes(status)) {
    return res.status(400).json({ message: 'Trang thai khong hop le' });
  }
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ message: 'Khong tim thay don hang' });
  if (order.status === 'delivered' || order.status === 'cancelled') {
    return res.status(400).json({ message: 'Don da ket thuc, khong the doi trang thai' });
  }

  order.status = status;
  order.statusHistory.push({ status, at: new Date() });
  // Giao thanh cong -> coi nhu da thanh toan (COD) + tang so da ban (1 lan duy nhat)
  if (status === 'delivered') {
    order.paymentStatus = 'paid';
    if (!order.counted) {
      order.counted = true;
      for (const item of order.items) {
        await Book.updateOne({ _id: item.book }, { $inc: { soldCount: item.quantity } });
      }
    }
  }
  await order.save();
  // Day cap nhat real-time cho chu don hang
  emitToUser(order.user.toString(), 'order:update', order);
  res.json({ order });
});

/* ----------------------------- KHACH HANG ----------------------------- */

// GET /api/admin/customers
export const adminGetCustomers = asyncHandler(async (_req: Request, res: Response) => {
  const users = await User.find().sort({ createdAt: -1 });
  // Gan so don + tong chi tieu cho moi user
  const spend = await Order.aggregate([
    { $match: { status: 'delivered' } },
    { $group: { _id: '$user', orders: { $sum: 1 }, spent: { $sum: '$total' } } },
  ]);
  const map = new Map(spend.map((s) => [String(s._id), s]));
  const customers = users.map((u) => ({
    id: u._id,
    name: u.name,
    email: u.email,
    role: u.role,
    avatar: u.avatar,
    banned: u.banned,
    createdAt: (u as unknown as { createdAt: Date }).createdAt,
    orders: map.get(String(u._id))?.orders || 0,
    spent: map.get(String(u._id))?.spent || 0,
  }));
  res.json({ customers });
});

// PUT /api/admin/customers/:id/role  { role }
export const adminSetRole = asyncHandler(async (req: Request, res: Response) => {
  const { role } = req.body as { role?: 'user' | 'admin' };
  if (role !== 'user' && role !== 'admin')
    return res.status(400).json({ message: 'Vai tro khong hop le' });
  const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true });
  if (!user) return res.status(404).json({ message: 'Khong tim thay khach hang' });
  res.json({ message: 'Da cap nhat vai tro', role: user.role });
});

// POST /api/admin/customers  { name, email, password, role? }
export const adminCreateCustomer = asyncHandler(async (req: Request, res: Response) => {
  const { name, email, password, role } = req.body as {
    name?: string;
    email?: string;
    password?: string;
    role?: 'user' | 'admin';
  };
  if (!name || !email || !password)
    return res.status(400).json({ message: 'Thieu ten, email hoac mat khau' });
  if (password.length < 6) return res.status(400).json({ message: 'Mat khau toi thieu 6 ky tu' });
  const exists = await User.findOne({ email: email.toLowerCase() });
  if (exists) return res.status(409).json({ message: 'Email da duoc su dung' });
  const user = await User.create({ name, email, password, role: role === 'admin' ? 'admin' : 'user' });
  res.status(201).json({ id: user._id, name: user.name, email: user.email });
});

// PUT /api/admin/customers/:id/ban  { banned }
export const adminBanCustomer = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { banned } = req.body as { banned?: boolean };
  if (req.params.id === req.user!.id)
    return res.status(400).json({ message: 'Khong the tu khoa chinh minh' });
  const user = await User.findByIdAndUpdate(req.params.id, { banned: !!banned }, { new: true });
  if (!user) return res.status(404).json({ message: 'Khong tim thay khach hang' });
  res.json({ message: banned ? 'Da khoa tai khoan' : 'Da mo khoa', banned: user.banned });
});

// DELETE /api/admin/customers/:id
export const adminDeleteCustomer = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (req.params.id === req.user!.id)
    return res.status(400).json({ message: 'Khong the tu xoa chinh minh' });
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) return res.status(404).json({ message: 'Khong tim thay khach hang' });
  res.json({ message: 'Da xoa khach hang' });
});

/* ----------------------------- DANH GIA ----------------------------- */

// GET /api/admin/reviews
export const adminGetReviews = asyncHandler(async (_req: Request, res: Response) => {
  const reviews = await Review.find()
    .populate('user', 'name email')
    .populate('book', 'title')
    .sort({ createdAt: -1 })
    .limit(200);
  res.json({ reviews });
});

// DELETE /api/admin/reviews/:id
export const adminDeleteReview = asyncHandler(async (req: Request, res: Response) => {
  const review = await Review.findByIdAndDelete(req.params.id);
  if (!review) return res.status(404).json({ message: 'Khong tim thay danh gia' });
  res.json({ message: 'Da xoa danh gia' });
});

/* ----------------------------- COUPON ----------------------------- */

// GET /api/admin/coupons
export const adminGetCoupons = asyncHandler(async (_req: Request, res: Response) => {
  const coupons = await Coupon.find().sort({ createdAt: -1 });
  res.json({ coupons });
});

// POST /api/admin/coupons
export const adminCreateCoupon = asyncHandler(async (req: Request, res: Response) => {
  const body = req.body as Record<string, unknown>;
  if (!body.code || body.value == null)
    return res.status(400).json({ message: 'Thieu ma hoac gia tri' });
  const exists = await Coupon.findOne({ code: String(body.code).toUpperCase().trim() });
  if (exists) return res.status(409).json({ message: 'Ma giam gia da ton tai' });
  const coupon = await Coupon.create(body);
  res.status(201).json({ coupon });
});

// PUT /api/admin/coupons/:id
export const adminUpdateCoupon = asyncHandler(async (req: Request, res: Response) => {
  const coupon = await Coupon.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!coupon) return res.status(404).json({ message: 'Khong tim thay ma' });
  res.json({ coupon });
});

// DELETE /api/admin/coupons/:id
export const adminDeleteCoupon = asyncHandler(async (req: Request, res: Response) => {
  const coupon = await Coupon.findByIdAndDelete(req.params.id);
  if (!coupon) return res.status(404).json({ message: 'Khong tim thay ma' });
  res.json({ message: 'Da xoa ma giam gia' });
});

/* ----------------------------- THONG KE ----------------------------- */

// GET /api/admin/stats
export const adminStats = asyncHandler(async (_req: Request, res: Response) => {
  const [totalBooks, totalCustomers, statusAgg, revenueAgg, topBooks, recentOrders] =
    await Promise.all([
      Book.countDocuments(),
      User.countDocuments({ role: 'user' }),
      Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      // Doanh thu = cac don da giao
      Order.aggregate([
        { $match: { status: 'delivered' } },
        { $group: { _id: null, revenue: { $sum: '$total' }, orders: { $sum: 1 } } },
      ]),
      Book.find().sort({ soldCount: -1 }).limit(5).select('title image soldCount price discount'),
      Order.find().populate('user', 'name').sort({ createdAt: -1 }).limit(8),
    ]);

  // Doanh thu 14 ngay gan nhat
  const since = new Date();
  since.setDate(since.getDate() - 13);
  since.setHours(0, 0, 0, 0);
  const daily = await Order.aggregate([
    { $match: { status: 'delivered', updatedAt: { $gte: since } } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$updatedAt' } },
        revenue: { $sum: '$total' },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  const statusCount: Record<string, number> = {};
  statusAgg.forEach((s) => (statusCount[s._id] = s.count));

  res.json({
    totalBooks,
    totalCustomers,
    totalOrders: Object.values(statusCount).reduce((a, b) => a + b, 0),
    revenue: revenueAgg[0]?.revenue || 0,
    deliveredOrders: revenueAgg[0]?.orders || 0,
    statusCount,
    topBooks,
    recentOrders,
    daily,
  });
});
