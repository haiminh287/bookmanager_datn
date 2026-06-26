import { Response } from 'express';
import { Cart } from '../models/Cart';
import { Book } from '../models/Book';
import { asyncHandler } from '../utils/asyncHandler';
import { AuthRequest } from '../middleware/auth.middleware';

// Lay (hoac tao) gio hang cua user, da populate thong tin sach
const getPopulatedCart = async (userId: string) => {
  let cart = await Cart.findOne({ user: userId }).populate('items.book');
  if (!cart) cart = await Cart.create({ user: userId, items: [] });
  // Loai bo item co sach da bi xoa
  cart.items = cart.items.filter((i) => i.book);
  return cart;
};

// GET /api/cart
export const getCart = asyncHandler(async (req: AuthRequest, res: Response) => {
  const cart = await getPopulatedCart(req.user!.id);
  res.json({ cart });
});

// POST /api/cart  { bookId, quantity }
export const addToCart = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { bookId, quantity = 1 } = req.body as { bookId?: string; quantity?: number };
  if (!bookId) return res.status(400).json({ message: 'Thieu bookId' });

  const book = await Book.findById(bookId);
  if (!book) return res.status(404).json({ message: 'Khong tim thay sach' });

  const qty = Math.max(1, Number(quantity) || 1);
  let cart = await Cart.findOne({ user: req.user!.id });
  if (!cart) cart = await Cart.create({ user: req.user!.id, items: [] });

  const existing = cart.items.find((i) => i.book.toString() === bookId);
  if (existing) existing.quantity += qty;
  else cart.items.push({ book: book._id as never, quantity: qty });

  await cart.save();
  const populated = await getPopulatedCart(req.user!.id);
  res.status(201).json({ cart: populated });
});

// PUT /api/cart/:bookId  { quantity }  -> dat so luong tuyet doi
export const updateCartItem = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { quantity } = req.body as { quantity?: number };
  const qty = Number(quantity);
  if (!qty || qty < 1) return res.status(400).json({ message: 'So luong khong hop le' });

  const cart = await Cart.findOne({ user: req.user!.id });
  if (!cart) return res.status(404).json({ message: 'Gio hang trong' });

  const item = cart.items.find((i) => i.book.toString() === req.params.bookId);
  if (!item) return res.status(404).json({ message: 'San pham khong co trong gio' });

  item.quantity = qty;
  await cart.save();
  const populated = await getPopulatedCart(req.user!.id);
  res.json({ cart: populated });
});

// DELETE /api/cart/:bookId
export const removeCartItem = asyncHandler(async (req: AuthRequest, res: Response) => {
  const cart = await Cart.findOne({ user: req.user!.id });
  if (!cart) return res.status(404).json({ message: 'Gio hang trong' });

  cart.items = cart.items.filter((i) => i.book.toString() !== req.params.bookId);
  await cart.save();
  const populated = await getPopulatedCart(req.user!.id);
  res.json({ cart: populated });
});

// DELETE /api/cart  -> xoa toan bo gio
export const clearCart = asyncHandler(async (req: AuthRequest, res: Response) => {
  await Cart.findOneAndUpdate({ user: req.user!.id }, { items: [] });
  res.json({ cart: { items: [] } });
});
