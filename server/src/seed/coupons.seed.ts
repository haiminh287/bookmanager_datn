import mongoose from 'mongoose';
import { Coupon } from '../models/Coupon';
import { env } from '../config/env';

// Tao vai ma giam gia mau. Chay: npm run seed:coupons
const COUPONS = [
  { code: 'WELCOME10', type: 'percent', value: 10, minOrder: 0, maxDiscount: 50000, active: true },
  { code: 'SALE50K', type: 'fixed', value: 50000, minOrder: 200000, active: true },
  { code: 'FREESHIP', type: 'fixed', value: 30000, minOrder: 0, active: true },
  { code: 'VIP20', type: 'percent', value: 20, minOrder: 300000, maxDiscount: 100000, active: true },
];

async function run() {
  await mongoose.connect(env.MONGO_URI);
  for (const c of COUPONS) {
    await Coupon.updateOne({ code: c.code }, { $setOnInsert: c }, { upsert: true });
  }
  console.log(`✓ Da tao/dong bo ${COUPONS.length} ma giam gia`);
  await mongoose.disconnect();
  process.exit(0);
}

run().catch((err) => {
  console.error('✗ Seed coupon that bai:', err);
  process.exit(1);
});
