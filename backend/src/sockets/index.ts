import { Server, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret';

const userSockets = new Map<number, string>();

export function initSockets(io: Server) {
  io.on('connection', (socket: Socket) => {
    socket.on('auth', (token: string) => {
      try {
        const payload = jwt.verify(token, JWT_SECRET) as any;
        userSockets.set(payload.id, socket.id);
        socket.data.userId = payload.id;
      } catch { /* ignore */ }
    });

    socket.on('subscribe', (symbols: string[]) => {
      const prev = socket.data.subs || [];
      for (const s of prev) socket.leave(`sym:${s}`);

      for (const s of symbols) socket.join(`sym:${s}`);
      socket.data.subs = symbols;
    });

    socket.on('disconnect', () => {
      for (const [u, sid] of userSockets) if (sid === socket.id) userSockets.delete(u);
    });
  });
}

export function getSocketIdForUser(userId: number): string | undefined {
  return userSockets.get(userId);
}