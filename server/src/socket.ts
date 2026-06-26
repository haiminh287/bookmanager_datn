import { Server } from 'socket.io';
import http from 'http';
import { verifyToken } from './utils/jwt';
import { env } from './config/env';

let io: Server | null = null;

// Khoi tao Socket.IO, xac thuc bang JWT, moi user vao 1 room rieng
export const initSocket = (server: http.Server) => {
  io = new Server(server, { cors: { origin: env.CLIENT_URL } });

  io.use((socket, next) => {
    const token = socket.handshake.auth?.token as string | undefined;
    if (!token) return next(new Error('Thieu token'));
    try {
      const payload = verifyToken(token);
      socket.data.userId = payload.id;
      next();
    } catch {
      next(new Error('Token khong hop le'));
    }
  });

  io.on('connection', (socket) => {
    socket.join(`user:${socket.data.userId}`);
  });

  return io;
};

// Day su kien toi 1 user cu the
export const emitToUser = (userId: string, event: string, payload: unknown) => {
  io?.to(`user:${userId}`).emit(event, payload);
};
