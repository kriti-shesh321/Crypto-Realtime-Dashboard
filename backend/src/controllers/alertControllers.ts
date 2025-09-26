import { Request, Response } from 'express';
import { Alert, CreateAlertRequest, CreateAlertResponse } from "../types/types";
import { pool } from '../config/db';

export async function createAlert(req: Request, res: Response) {
  try {
    const userId = (req as any).user.id;
    const { symbol, condition, threshold }: CreateAlertRequest = req.body;
    if (!symbol || !condition || threshold == null) {
      return res.status(400).json({ message: 'symbol, condition, threshold required' });
    }

    const insertQ = `INSERT INTO alerts (user_id, symbol, condition, threshold) VALUES ($1,$2,$3,$4) RETURNING *`;
    const { rows } = await pool.query<Alert>(insertQ, [userId, symbol.toLowerCase(), condition, threshold]);

    return res.status(201).json(rows[0] as CreateAlertResponse);
  } catch (err) {
    console.error('createAlert err', err);
    return res.status(500).json({ message: 'server error' });
  }
}

export async function listAlerts(req: Request, res: Response) {
  try {
    const userId = (req as any).user.id;
    const { rows } = await pool.query<Alert[]>(`SELECT * FROM alerts WHERE user_id = $1 ORDER BY created_at DESC`, [userId]);
    return res.json(rows);
  } catch (err) {
    console.error('listAlerts err', err);
    return res.status(500).json({ message: 'server error' });
  }
}