import express from 'express';
import cors from 'cors';
import http from 'http';
import mongoose from 'mongoose';
import { env } from './config/env';
import { initSocket } from './socket';
import authRoutes from './routes/auth.routes';
import bookRoutes from './routes/book.routes';
import cartRoutes from './routes/cart.routes';
import orderRoutes from './routes/order.routes';
import miscRoutes from './routes/misc.routes';
import adminRoutes from './routes/admin.routes';
import { errorHandler } from './middleware/error.middleware';

const app = express();

app.use(cors({ origin: env.CLIENT_URL, credentials: true }));
app.use(express.json());

app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.use('/api/auth', authRoutes);
app.use('/api/books', bookRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api', miscRoutes);
app.use('/api/admin', adminRoutes);

app.use(errorHandler);

// Boc HTTP server de gan Socket.IO
const server = http.createServer(app);
initSocket(server);

const start = async () => {
  try {
    await mongoose.connect(env.MONGO_URI);
    console.log('✓ Da ket noi MongoDB');
    server.listen(env.PORT, () => {
      console.log(`✓ Server chay tai http://localhost:${env.PORT}`);
    });
  } catch (err) {
    console.error('✗ Khong the khoi dong server:', err);
    process.exit(1);
  }
};

start();
