import type { LoginResponse, CreateAlertReq } from './types';

const API_BASE = (window.__API_BASE__ = window.__API_BASE__ || 'http://localhost:8000/api/v1');

function getToken(): string | null {
  return localStorage.getItem('jwtToken');
}

export async function login(username: string, password: string): Promise<LoginResponse> {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  });
  return res.json();
}

export async function createAlert(token: string | null, payload: CreateAlertReq) {
  const t = token || getToken();
  const res = await fetch(`${API_BASE}/alerts`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(t ? { Authorization: 'Bearer ' + t } : {}) },
    body: JSON.stringify(payload)
  });
  return res.json();
}