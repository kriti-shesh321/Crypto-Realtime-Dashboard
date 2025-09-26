import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret';

export function requireAuth(req: Request, res: Response, next: NextFunction) {
    const h = req.headers.authorization;
    if (!h?.startsWith('Bearer ')) return res.status(401).json({ message: 'No token, access denied.' });

    const token = h.split(' ')[1];
    try {
        const payload = jwt.verify(token, JWT_SECRET) as any;
        (req as any).user = { id: payload.id, username: payload.username };
        next();
    } catch {
        return res.status(401).json({ message: 'Invalid token' });
    }
}