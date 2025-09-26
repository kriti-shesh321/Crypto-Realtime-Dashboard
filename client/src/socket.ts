import type { PriceUpdate, AlertPayload } from './types';
import { io, Socket } from 'socket.io-client';

const SOCKET_URL = (window.__SOCKET_URL__ = window.__SOCKET_URL__ || 'http://localhost:8000');

let socket: Socket | null = null;

export function connectSocket(token: string, onPrice: (p: PriceUpdate) => void, onAlert: (a: AlertPayload) => void) {
  socket = io(SOCKET_URL);
  socket.on('connect', () => {
    if (socket) {
      socket.emit('auth', token);
    }
  });
  socket.on('priceUpdate', (p: PriceUpdate) => onPrice && onPrice(p));
  socket.on('alert', (a: AlertPayload) => onAlert && onAlert(a));
  return socket;
}

export function subscribe(symbols: string[]) {
  if (!socket) throw new Error('socket not connected');
  socket.emit('subscribe', symbols);
}