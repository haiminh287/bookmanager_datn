import { Response } from 'express';
import { Favorite } from '../models/Favorite';
import { Book } from '../models/Book';
import { asyncHandler } from '../utils/asyncHandler';
import { AuthRequest } from '../middleware/auth.middleware';

// GET /api/favorites  -> danh sach sach yeu thich
export const getFavorites = asyncHandler(async (req: AuthRequest, res: Response) => {
  const favs = await Favorite.find({ user: req.user!.id }).populate('book').sort({ createdAt: -1 });
  const books = favs.map((f) => f.book).filter(Boolean);
  res.json({ books });
});

// GET /api/favorites/ids  -> chi tra ve mang id (de FE biet da thich gi)
export const getFavoriteIds = asyncHandler(async (req: AuthRequest, res: Response) => {
  const favs = await Favorite.find({ user: req.user!.id }).select('book');
  res.json({ ids: favs.map((f) => f.book.toString()) });
});

// POST /api/favorites/:bookId  -> toggle thich / bo thich
export const toggleFavorite = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { bookId } = req.params;
  const book = await Book.findById(bookId);
  if (!book) return res.status(404).json({ message: 'Khong tim thay sach' });

  const existing = await Favorite.findOne({ user: req.user!.id, book: bookId });
  if (existing) {
    await existing.deleteOne();
    return res.json({ favorited: false });
  }
  await Favorite.create({ user: req.user!.id, book: bookId });
  res.json({ favorited: true });
});
