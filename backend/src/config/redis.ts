import Redis from 'ioredis';
import dotenv from 'dotenv';
dotenv.config();

const connectionString = process.env.REDIS_PUBLIC_URL;

if (!connectionString) {
  throw new Error('REDIS_PUBLIC_URL environment variable is not set');
}

export const redis = new Redis(connectionString);