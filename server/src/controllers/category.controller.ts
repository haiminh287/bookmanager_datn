import { Request, Response } from 'express';
import { Category } from '../models/Category';
import { Book } from '../models/Book';
import { asyncHandler } from '../utils/asyncHandler';
import { slugify } from '../utils/helpers';

// GET /api/categories  (cong khai) -> kem so luong sach moi the loai
export const listCategories = asyncHandler(async (_req: Request, res: Response) => {
  const categories = await Category.find().sort({ name: 1 });
  const counts = await Book.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }]);
  const countMap = new Map(counts.map((c) => [c._id, c.count]));
  res.json({
    categories: categories.map((c) => ({
      _id: c._id,
      name: c.name,
      slug: c.slug,
      bookCount: countMap.get(c.name) || 0,
    })),
  });
});

// POST /api/admin/categories  { name }
export const createCategory = asyncHandler(async (req: Request, res: Response) => {
  const { name } = req.body as { name?: string };
  if (!name?.trim()) return res.status(400).json({ message: 'Thieu ten the loai' });
  const slug = slugify(name);
  const exists = await Category.findOne({ $or: [{ name: name.trim() }, { slug }] });
  if (exists) return res.status(409).json({ message: 'The loai da ton tai' });
  const category = await Category.create({ name: name.trim(), slug });
  res.status(201).json({ category });
});

// PUT /api/admin/categories/:id  { name }
export const updateCategory = asyncHandler(async (req: Request, res: Response) => {
  const { name } = req.body as { name?: string };
  if (!name?.trim()) return res.status(400).json({ message: 'Thieu ten the loai' });
  const category = await Category.findById(req.params.id);
  if (!category) return res.status(404).json({ message: 'Khong tim thay the loai' });

  const oldName = category.name;
  category.name = name.trim();
  category.slug = slugify(name);
  await category.save();
  // Cap nhat category tren cac sach lien quan
  await Book.updateMany({ category: oldName }, { category: category.name });
  res.json({ category });
});

// DELETE /api/admin/categories/:id
export const deleteCategory = asyncHandler(async (req: Request, res: Response) => {
  const category = await Category.findById(req.params.id);
  if (!category) return res.status(404).json({ message: 'Khong tim thay the loai' });
  await category.deleteOne();
  // Sach thuoc the loai nay chuyen ve "Khac"
  await Book.updateMany({ category: category.name }, { category: 'Khac' });
  res.json({ message: 'Da xoa the loai' });
});
