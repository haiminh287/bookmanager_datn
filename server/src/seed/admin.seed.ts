import mongoose from 'mongoose';
import { User } from '../models/User';
import { env } from '../config/env';

// Tao tai khoan admin dau tien neu chua ton tai.
// Chay: npm run seed
const seedAdmin = async () => {
  await mongoose.connect(env.MONGO_URI);

  const existing = await User.findOne({ email: env.ADMIN_EMAIL.toLowerCase() });
  if (existing) {
    if (existing.role !== 'admin') {
      existing.role = 'admin';
      await existing.save();
      console.log(`✓ Da nang quyen admin cho ${env.ADMIN_EMAIL}`);
    } else {
      console.log(`• Admin da ton tai: ${env.ADMIN_EMAIL}`);
    }
  } else {
    await User.create({
      name: env.ADMIN_NAME,
      email: env.ADMIN_EMAIL,
      password: env.ADMIN_PASSWORD,
      role: 'admin',
    });
    console.log(`✓ Da tao admin: ${env.ADMIN_EMAIL} / ${env.ADMIN_PASSWORD}`);
  }

  await mongoose.disconnect();
  process.exit(0);
};

seedAdmin().catch((err) => {
  console.error('✗ Seed that bai:', err);
  process.exit(1);
});
