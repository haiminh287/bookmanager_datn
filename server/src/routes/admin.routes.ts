import { Router } from 'express';
import { protect, requireAdmin } from '../middleware/auth.middleware';
import {
  createBook,
  updateBook,
  deleteBook,
  adminGetOrders,
  adminUpdateOrderStatus,
  adminGetCustomers,
  adminSetRole,
  adminCreateCustomer,
  adminBanCustomer,
  adminDeleteCustomer,
  adminGetReviews,
  adminDeleteReview,
  adminGetCoupons,
  adminCreateCoupon,
  adminUpdateCoupon,
  adminDeleteCoupon,
  adminStats,
} from '../controllers/admin.controller';
import {
  createCategory,
  updateCategory,
  deleteCategory,
} from '../controllers/category.controller';

const router = Router();
router.use(protect, requireAdmin); // toan bo can quyen admin

router.get('/stats', adminStats);

// Sach
router.post('/books', createBook);
router.put('/books/:id', updateBook);
router.delete('/books/:id', deleteBook);

// The loai
router.post('/categories', createCategory);
router.put('/categories/:id', updateCategory);
router.delete('/categories/:id', deleteCategory);

// Don hang
router.get('/orders', adminGetOrders);
router.put('/orders/:id/status', adminUpdateOrderStatus);

// Khach hang
router.get('/customers', adminGetCustomers);
router.post('/customers', adminCreateCustomer);
router.put('/customers/:id/role', adminSetRole);
router.put('/customers/:id/ban', adminBanCustomer);
router.delete('/customers/:id', adminDeleteCustomer);

// Danh gia
router.get('/reviews', adminGetReviews);
router.delete('/reviews/:id', adminDeleteReview);

// Coupon
router.get('/coupons', adminGetCoupons);
router.post('/coupons', adminCreateCoupon);
router.put('/coupons/:id', adminUpdateCoupon);
router.delete('/coupons/:id', adminDeleteCoupon);

export default router;
