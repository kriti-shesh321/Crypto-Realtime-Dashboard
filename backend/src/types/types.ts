export interface LoginRequest {
    username: string;
    password: string;
}

export interface LoginResponse {
    token: string;
    user: {
        id: number;
        username: string;
        created_at: string;
    };
}

export interface User {
    id: number;
    username: string;
    password_hash: string;
    created_at: string;
}

export interface Alert {
    id: number;
    user_id: number;
    symbol: string;
    condition: 'gt' | 'lt';
    threshold: number;
    triggered: boolean;
    last_triggered_at?: string;
    created_at: string;
}


export interface CreateAlertRequest {
    symbol: string;
    condition: 'gt' | 'lt';
    threshold: number;
}

export interface CreateAlertResponse extends Alert { }

export interface PriceUpdate {
    symbol: string;
    price: number;
    ts: number;
}

export interface ClientToServerEvents {
    subscribe: (symbols: string[]) => void;
}

export interface ServerToClientEvents {
    price: (update: PriceUpdate) => void;
    alert: (alert: Alert & { price: number; }) => void;
}