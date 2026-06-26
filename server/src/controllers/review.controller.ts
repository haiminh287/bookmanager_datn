import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { Review } from '../models/Review';
import { Order } from '../models/Order';
import { Book } from '../models/Book';
import { asyncHandler } from '../utils/asyncHandler';
import { AuthRequest } from '../middleware/auth.middleware';

// Tinh lai rating trung binh cho 1 sach tu cac review
const recalcBookRating = async (bookId: mongoose.Types.ObjectId | string) => {
  const stats = await Review.aggregate([
    { $match: { book: new mongoose.Types.ObjectId(String(bookId)) } },
    { $group: { _id: '$book', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  const { avg = 0, count = 0 } = stats[0] || {};
  await Book.findByIdAndUpdate(bookId, {
    rating: Math.round(avg * 10) / 10,
    ratingCount: count,
  });
};

// GET /api/reviews/book/:bookId  (cong khai)
export const getBookReviews = asyncHandler(async (req: Request, res: Response) => {
  const reviews = await Review.find({ book: req.params.bookId })
    .populate('user', 'name avatar')
    .sort({ createdAt: -1 });
  res.json({ reviews });
});

// GET /api/reviews/can-review/:bookId  -> user co the danh gia cuon nay khong
export const canReview = asyncHandler(async (req: AuthRequest, res: Response) => {
  const order = await Order.findOne({
    user: req.user!.id,
    status: 'delivered',
    items: { $elemMatch: { book: req.params.bookId, reviewed: false } },
  });
  res.json({ canReview: !!order, orderId: order?.id || null });
});

// POST /api/reviews  { orderId, bookId, rating, comment }
export const createReview = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { orderId, bookId, rating, comment } = req.body as {
    orderId?: string;
    bookId?: string;
    rating?: number;
    comment?: string;
  };
  if (!orderId || !bookId || !rating) {
    return res.status(400).json({ message: 'Thieu thong tin danh gia' });
  }

  const order = await Order.findOne({ _id: orderId, user: req.user!.id });
  if (!order) return res.status(404).json({ message: 'Khong tim thay don hang' });
  if (order.status !== 'delivered') {
    return res.status(400).json({ message: 'Chi danh gia khi don da giao thanh cong' });
  }

  const item = order.items.find((i) => i.book.toString() === bookId);
  if (!item) return res.status(400).json({ message: 'Sach khong thuoc don hang nay' });
  if (item.reviewed) return res.status(400).json({ message: 'Ban da danh gia cuon nay' });

  await Review.create({
    book: bookId,
    user: req.user!.id,
    order: orderId,
    rating: Math.min(5, Math.max(1, Number(rating))),
    comment: comment || '',
  });

  item.reviewed = true;
  await order.save();
  await recalcBookRating(bookId);

  res.status(201).json({ message: 'Cam on ban da danh gia' });
});
