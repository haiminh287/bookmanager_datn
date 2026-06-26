import { Request, Response } from 'express';
import { Book } from '../models/Book';
import { asyncHandler } from '../utils/asyncHandler';

// Anh xa option sort tu query sang Mongo sort
const SORT_MAP: Record<string, Record<string, 1 | -1>> = {
  newest: { createdAt: -1 },
  bestselling: { soldCount: -1 },
  rating: { rating: -1 },
  'price-asc': { price: 1 },
  'price-desc': { price: -1 },
};

// GET /api/books?page=1&limit=12&search=&category=&sort=newest
export const getBooks = asyncHandler(async (req: Request, res: Response) => {
  const page = Math.max(1, parseInt(String(req.query.page)) || 1);
  const limit = Math.min(48, Math.max(1, parseInt(String(req.query.limit)) || 12));
  const { search, category, sort } = req.query as Record<string, string>;

  const filter: Record<string, unknown> = {};
  if (search) filter.title = { $regex: search, $options: 'i' };
  if (category && category !== 'all') filter.category = category;

  const sortBy = SORT_MAP[sort] || SORT_MAP.newest;

  const [books, total] = await Promise.all([
    Book.find(filter)
      .sort(sortBy)
      .skip((page - 1) * limit)
      .limit(limit),
    Book.countDocuments(filter),
  ]);

  res.json({
    books,
    page,
    limit,
    total,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  });
});

// GET /api/books/categories  -> danh sach category co trong DB
export const getCategories = asyncHandler(async (_req: Request, res: Response) => {
  const categories = await Book.distinct('category');
  res.json({ categories });
});

// GET /api/books/featured  -> top ban chay + sach flash sale (dang giam gia)
export const getFeatured = asyncHandler(async (_req: Request, res: Response) => {
  const [topSelling, flashSale] = await Promise.all([
    Book.find().sort({ soldCount: -1 }).limit(10),
    // Flash sale: giam gia nhieu nhat
    Book.find({ discount: { $gte: 20 } }).sort({ discount: -1 }).limit(10),
  ]);
  res.json({ topSelling, flashSale });
});

// GET /api/books/:id
export const getBookById = asyncHandler(async (req: Request, res: Response) => {
  const book = await Book.findById(req.params.id);
  if (!book) return res.status(404).json({ message: 'Khong tim thay sach' });
  res.json({ book });
});
