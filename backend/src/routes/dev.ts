import { Router } from 'express';
import { Server } from 'socket.io';
import { redis } from '../config/redis';
import { pool } from '../config/db';
import { getSocketIdForUser } from '../sockets';

export default function createDevRouter(io: Server) {
  const router = Router();

  if (process.env.NODE_ENV === 'production') {
    router.all('*', (req, res) => res.status(403).json({ error: 'Dev routes disabled in production' }));
    return router;
  }

  // only for Development - inject price, update cache + emit + evaluate alerts
  router.post('/price', async (req, res) => {
    try {
      const { symbol, price } = req.body;
      if (!symbol || typeof price !== 'number') return res.status(400).json({ error: 'symbol and numeric price required' });

      const sym = symbol.toLowerCase();
      const ts = Date.now();
      const key = `price:${sym}`;
      const value = JSON.stringify({ symbol: sym, price, ts });

      await redis.set(key, value, 'EX', 30);

      io.to(`sym:${sym}`).emit('priceUpdate', { symbol: sym, price, ts });

      // evaluating alerts for this symbol (select untriggered rules)
      const q = `SELECT id, user_id, condition, threshold FROM alerts WHERE symbol = $1 AND triggered = false`;
      const { rows } = await pool.query(q, [sym]);

      const triggered: any[] = [];
      for (const a of rows) {
        const shouldTrigger = (a.condition === 'gt' && price > Number(a.threshold))
                           || (a.condition === 'lt' && price < Number(a.threshold));
        if (!shouldTrigger) continue;

        await pool.query('UPDATE alerts SET triggered = true, last_triggered_at = now() WHERE id = $1', [a.id]);

        // attempting real-time push to user socket if connected
        const socketId = getSocketIdForUser(a.user_id);
        const payload = { alertId: a.id, symbol: sym, price, triggeredAt: ts };
        if (socketId) io.to(socketId).emit('alert', payload);

        triggered.push({ id: a.id, user_id: a.user_id });
      }

      return res.json({ ok: true, injected: { symbol: sym, price, ts }, triggered });
    } catch (e: any) {
      console.error('dev/price err', e);
      return res.status(500).json({ error: e.message });
    }
  });

  return router;
}