import { Router } from 'express';
import { checkCoupon } from '../controllers/coupon.controller';
import { getBookReviews, createReview, canReview } from '../controllers/review.controller';
import {
  getFavorites,
  getFavoriteIds,
  toggleFavorite,
} from '../controllers/favorite.controller';
import { listCategories } from '../controllers/category.controller';
import {
  createPayment,
  confirmSimulated,
  vnpayReturn,
} from '../controllers/payment.controller';
import { protect } from '../middleware/auth.middleware';

const router = Router();

// Categories (cong khai)
router.get('/categories', listCategories);

// Coupon
router.post('/coupons/validate', checkCoupon);

// Reviews
router.get('/reviews/book/:bookId', getBookReviews);
router.get('/reviews/can-review/:bookId', protect, canReview);
router.post('/reviews', protect, createReview);

// Favorites (can dang nhap)
router.get('/favorites', protect, getFavorites);
router.get('/favorites/ids', protect, getFavoriteIds);
router.post('/favorites/:bookId', protect, toggleFavorite);

// Payment
router.post('/payment/create', protect, createPayment);
router.post('/payment/simulate/confirm', protect, confirmSimulated);
router.get('/payment/vnpay/return', vnpayReturn);

export default router;
