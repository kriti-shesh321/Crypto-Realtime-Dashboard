import { Request, Response } from 'express';
import { redis } from '../config/redis';
import axios from 'axios';
import { PriceUpdate } from "../types/types";

const COINGECKO = process.env.COINGECKO_BASE_URL;
const COINGECKO_API_KEY = process.env.COINGECKO_API_KEY || '';

export async function getPrice(req: Request, res: Response) {
    const symbol = (req.params.symbol || '').toLowerCase();
    if (!symbol) return res.status(400).json({ message: 'symbol required' });

    const key = `price:${symbol}`;
    try {
        const cached = await redis.get(key);
        if (cached) {
            return res.json({ source: 'cache', ...JSON.parse(cached) } as PriceUpdate);
        }

        // fallback to API
        const url = `${COINGECKO}/simple/price?ids=${encodeURIComponent(symbol)}&vs_currencies=usd`;
        const resp = await axios.get(
            url,
            {
                timeout: 8000,
                headers: { 'x_cg_demo_api_key': COINGECKO_API_KEY }
            }
        );
        const price = resp.data?.[symbol]?.usd;
        if (typeof price !== 'number') return res.status(404).json({ message: 'price not found' });

        const ts = Date.now();
        const value = JSON.stringify({ symbol, price, ts });
        await redis.set(key, value, 'EX', 30);

        return res.json({ source: 'api', symbol, price, ts } as PriceUpdate);
    } catch (err) {
        console.error('getPrice error', (err as Error)?.message || err);
        return res.status(500).json({ message: 'server error' });
    }
}