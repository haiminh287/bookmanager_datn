import { Router } from 'express';
import { getBooks, getCategories, getFeatured, getBookById } from '../controllers/book.controller';

const router = Router();

router.get('/', getBooks);
router.get('/categories', getCategories);
router.get('/featured', getFeatured);
router.get('/:id', getBookById);

export default router;
