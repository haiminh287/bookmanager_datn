import { Router } from 'express';
import {
  register,
  login,
  googleLogin,
  getMe,
  updateProfile,
  changePassword,
} from '../controllers/auth.controller';
import { protect } from '../middleware/auth.middleware';

const router = Router();

// Public
router.post('/register', register);
router.post('/login', login);
router.post('/google', googleLogin);

// Can dang nhap
router.get('/me', protect, getMe);
router.put('/profile', protect, updateProfile);
router.put('/change-password', protect, changePassword);

export default router;
