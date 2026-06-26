import mongoose, { Document, Schema } from 'mongoose';

export interface ICoupon extends Document {
  code: string;
  type: 'percent' | 'fixed';
  value: number; // % neu percent, VND neu fixed
  minOrder: number; // gia tri don toi thieu de ap dung
  maxDiscount: number; // gioi han so tien giam (0 = khong gioi han), chi dung cho percent
  usageLimit: number; // so lan dung toi da (0 = khong gioi han)
  usedCount: number;
  expiresAt?: Date;
  active: boolean;
}

const couponSchema = new Schema<ICoupon>(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    type: { type: String, enum: ['percent', 'fixed'], default: 'percent' },
    value: { type: Number, required: true, min: 0 },
    minOrder: { type: Number, default: 0 },
    maxDiscount: { type: Number, default: 0 },
    usageLimit: { type: Number, default: 0 },
    usedCount: { type: Number, default: 0 },
    expiresAt: { type: Date },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// Tinh so tien giam cho mot gia tri don hang
export const couponDiscount = (coupon: ICoupon, subtotal: number): number => {
  let d = coupon.type === 'percent' ? (subtotal * coupon.value) / 100 : coupon.value;
  if (coupon.type === 'percent' && coupon.maxDiscount > 0) d = Math.min(d, coupon.maxDiscount);
  return Math.min(Math.round(d), subtotal);
};

export const Coupon = mongoose.model<ICoupon>('Coupon', couponSchema);
