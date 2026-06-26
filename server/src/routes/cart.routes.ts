import { Router } from 'express';
import {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
} from '../controllers/cart.controller';
import { protect } from '../middleware/auth.middleware';

const router = Router();
router.use(protect); // tat ca route gio hang can dang nhap

router.get('/', getCart);
router.post('/', addToCart);
router.delete('/', clearCart);
router.put('/:bookId', updateCartItem);
router.delete('/:bookId', removeCartItem);

export default router;
