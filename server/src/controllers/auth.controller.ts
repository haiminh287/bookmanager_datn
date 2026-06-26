import { Response } from 'express';
import { OAuth2Client } from 'google-auth-library';
import { User, IUser } from '../models/User';
import { signToken } from '../utils/jwt';
import { asyncHandler } from '../utils/asyncHandler';
import { AuthRequest } from '../middleware/auth.middleware';
import { env } from '../config/env';

const googleClient = new OAuth2Client(env.GOOGLE_CLIENT_ID);

// Du lieu user tra ve client (khong bao gio kem password)
const toClient = (user: IUser) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  avatar: user.avatar,
  phone: user.phone,
  address: user.address,
  role: user.role,
  authProvider: user.authProvider,
});

// POST /api/auth/register
export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body as {
    name?: string;
    email?: string;
    password?: string;
  };

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Vui long nhap day du thong tin' });
  }
  if (password.length < 6) {
    return res.status(400).json({ message: 'Mat khau toi thieu 6 ky tu' });
  }

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    return res.status(409).json({ message: 'Email da duoc su dung' });
  }

  const user = await User.create({ name, email, password });
  const token = signToken({ id: user.id, role: user.role });
  res.status(201).json({ token, user: toClient(user) });
});

// POST /api/auth/login
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body as { email?: string; password?: string };

  if (!email || !password) {
    return res.status(400).json({ message: 'Vui long nhap email va mat khau' });
  }

  // can +password vi schema dat select: false
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !user.password) {
    return res.status(401).json({ message: 'Email hoac mat khau khong dung' });
  }

  const match = await user.comparePassword(password);
  if (!match) {
    return res.status(401).json({ message: 'Email hoac mat khau khong dung' });
  }
  if (user.banned) {
    return res.status(403).json({ message: 'Tai khoan da bi khoa' });
  }

  const token = signToken({ id: user.id, role: user.role });
  res.json({ token, user: toClient(user) });
});

// POST /api/auth/google
export const googleLogin = asyncHandler(async (req, res) => {
  const { credential } = req.body as { credential?: string };
  if (!credential) {
    return res.status(400).json({ message: 'Thieu Google credential' });
  }
  if (!env.GOOGLE_CLIENT_ID) {
    return res.status(500).json({ message: 'Server chua cau hinh GOOGLE_CLIENT_ID' });
  }

  const ticket = await googleClient.verifyIdToken({
    idToken: credential,
    audience: env.GOOGLE_CLIENT_ID,
  });
  const payload = ticket.getPayload();
  if (!payload?.email) {
    return res.status(401).json({ message: 'Xac thuc Google that bai' });
  }

  let user = await User.findOne({ email: payload.email.toLowerCase() });
  if (!user) {
    user = await User.create({
      name: payload.name || payload.email,
      email: payload.email,
      avatar: payload.picture || '',
      authProvider: 'google',
      googleId: payload.sub,
    });
  }

  const token = signToken({ id: user.id, role: user.role });
  res.json({ token, user: toClient(user) });
});

// GET /api/auth/me
export const getMe = asyncHandler(async (req: AuthRequest, res: Response) => {
  const user = await User.findById(req.user!.id);
  if (!user) return res.status(404).json({ message: 'Khong tim thay nguoi dung' });
  res.json({ user: toClient(user) });
});

// PUT /api/auth/profile  (cap nhat ten / avatar)
export const updateProfile = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { name, avatar, phone, address } = req.body as {
    name?: string;
    avatar?: string;
    phone?: string;
    address?: string;
  };
  const user = await User.findById(req.user!.id);
  if (!user) return res.status(404).json({ message: 'Khong tim thay nguoi dung' });

  if (typeof name === 'string' && name.trim()) user.name = name.trim();
  if (typeof avatar === 'string') user.avatar = avatar;
  if (typeof phone === 'string') user.phone = phone;
  if (typeof address === 'string') user.address = address;
  await user.save();

  res.json({ user: toClient(user) });
});

// PUT /api/auth/change-password
export const changePassword = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { currentPassword, newPassword } = req.body as {
    currentPassword?: string;
    newPassword?: string;
  };

  if (!newPassword || newPassword.length < 6) {
    return res.status(400).json({ message: 'Mat khau moi toi thieu 6 ky tu' });
  }

  const user = await User.findById(req.user!.id).select('+password');
  if (!user) return res.status(404).json({ message: 'Khong tim thay nguoi dung' });

  // Tai khoan Google chua co mat khau -> khong cho doi o day
  if (user.authProvider === 'google' && !user.password) {
    return res.status(400).json({
      message: 'Tai khoan dang nhap bang Google khong co mat khau de doi',
    });
  }

  const match = await user.comparePassword(currentPassword || '');
  if (!match) {
    return res.status(401).json({ message: 'Mat khau hien tai khong dung' });
  }

  user.password = newPassword;
  await user.save();
  res.json({ message: 'Doi mat khau thanh cong' });
});
