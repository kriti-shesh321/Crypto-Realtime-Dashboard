export interface LoginResponse {
    token: string;
    user?: { id?: number; username?: string; created_at?: string; };
    message?: string;
}

export interface CreateAlertReq {
    symbol: string;
    condition: 'gt' | 'lt';
    threshold: number;
}

export interface PriceUpdate {
    symbol: string;
    price: number;
    ts: number;
}

export interface AlertPayload {
    alertId: number;
    symbol: string;
    price: number;
    triggeredAt: number;
}

declare global {
  interface Window {
    __API_BASE__?: string;
    __SOCKET_URL__?: string;
  }
}