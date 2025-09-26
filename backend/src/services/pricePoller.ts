import axios from 'axios';
import { redis } from '../config/redis';
import { Server } from 'socket.io';
import { pool } from "../config/db";
import { getSocketIdForUser } from "../sockets";
import { PriceUpdate, Alert } from '../types/types';

const COINGECKO = process.env.COINGECKO_BASE_URL;
const COINGECKO_API_KEY = process.env.COINGECKO_API_KEY || '';
const POLL_INTERVAL = Number(process.env.POLL_INTERVAL_MS) || 8000;

export function startPricePoller(io: Server, symbols: string[]) {
    if (!symbols || !symbols.length) return;

    const fetchAndCache = async () => {
        try {
            const ids = symbols.join(',');
            const vs = 'usd';
            const url = `${COINGECKO}/simple/price?ids=${encodeURIComponent(ids)}&vs_currencies=${vs}`;
            const resp = await axios.get(
                url,
                {
                    timeout: 8000,
                    headers: { 'x_cg_demo_api_key': COINGECKO_API_KEY }
                }
            );
            const data = resp.data ;

            const ts = Date.now();
            for (const sym of symbols) {
                const priceObj = data[sym];
                if (!priceObj || typeof priceObj.usd !== 'number') continue;
                const price = priceObj.usd;

                // caching in redis
                const key = `price:${sym}`;
                const value = JSON.stringify({ symbol: sym, price, ts });
                await redis.set(key, value, 'EX', 30); // expire in 30s

                io.to(`sym:${sym}`).emit('priceUpdate', { symbol: sym, price, ts } as PriceUpdate);

                // evaluate alerts for this symbol
                await checkAndTriggerAlerts(io, sym, price, ts);

            }
        } catch (err) {
            console.warn('pricePoller error', (err as Error)?.message || err);
        }
    };

    // run immediately, then after intervals
    fetchAndCache();
    const id = setInterval(fetchAndCache, POLL_INTERVAL);

    return () => clearInterval(id);
}


const checkAndTriggerAlerts = async (io: Server, symbol: string, price: number, ts: number) => {
    const q = `SELECT id, user_id, condition, threshold FROM alerts WHERE symbol = $1 AND triggered = false`;
    const { rows } = await pool.query(q, [symbol]);
    for (const a of rows) {
        const shouldTrigger = (a.condition === 'gt' && price > Number(a.threshold))
            || (a.condition === 'lt' && price < Number(a.threshold));
        if (!shouldTrigger) continue;

        await pool.query<Alert>('UPDATE alerts SET triggered = true, last_triggered_at = now() WHERE id = $1', [a.id]);

        // emitting alert to user via socket if connected
        const socketId = getSocketIdForUser(a.user_id);
        const payload = { alertId: a.id, symbol, price, triggeredAt: ts };
        if (socketId) {
            io.to(socketId).emit('alert', payload);
        }
    }
};