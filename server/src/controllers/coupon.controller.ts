import { Request, Response } from 'express';
import { Coupon, ICoupon, couponDiscount } from '../models/Coupon';
import { asyncHandler } from '../utils/asyncHandler';

// Kiem tra coupon hop le voi subtotal; tra ve { coupon, discount } hoac loi
export const validateCoupon = async (
  code: string,
  subtotal: number
): Promise<{ ok: true; coupon: ICoupon; discount: number } | { ok: false; message: string }> => {
  const coupon = await Coupon.findOne({ code: code.toUpperCase().trim() });
  if (!coupon || !coupon.active) return { ok: false, message: 'Ma giam gia khong ton tai' };
  if (coupon.expiresAt && coupon.expiresAt.getTime() < Date.now())
    return { ok: false, message: 'Ma giam gia da het han' };
  if (coupon.usageLimit > 0 && coupon.usedCount >= coupon.usageLimit)
    return { ok: false, message: 'Ma giam gia da het luot su dung' };
  if (subtotal < coupon.minOrder)
    return {
      ok: false,
      message: `Don toi thieu ${coupon.minOrder.toLocaleString('vi-VN')}d de dung ma nay`,
    };
  return { ok: true, coupon, discount: couponDiscount(coupon, subtotal) };
};

// POST /api/coupons/validate  { code, subtotal }
export const checkCoupon = asyncHandler(async (req: Request, res: Response) => {
  const { code, subtotal } = req.body as { code?: string; subtotal?: number };
  if (!code) return res.status(400).json({ message: 'Vui long nhap ma giam gia' });

  const result = await validateCoupon(code, Number(subtotal) || 0);
  if (!result.ok) return res.status(400).json({ message: result.message });

  res.json({
    code: result.coupon.code,
    type: result.coupon.type,
    value: result.coupon.value,
    discount: result.discount,
  });
});
