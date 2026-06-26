import { Router } from 'express';
import {
  createOrder,
  getMyOrders,
  getMyOrder,
  cancelOrder,
} from '../controllers/order.controller';
import { protect } from '../middleware/auth.middleware';

const router = Router();
router.use(protect);

router.post('/', createOrder);
router.get('/', getMyOrders);
router.get('/:id', getMyOrder);
router.put('/:id/cancel', cancelOrder);

export default router;
