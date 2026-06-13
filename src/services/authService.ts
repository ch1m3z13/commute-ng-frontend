import { ApiClientError } from '../lib/api';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001';
const TOKEN_KEY = 'commute_ng_token';

interface TokenPayload {
  uid: string;
  email?: string;
  exp?: number;
}

function decodeToken(token: string): TokenPayload | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const payload = JSON.parse(atob(parts[1]));
    return payload;
  } catch {
    return null;
  }
}

async function postAuth<T>(endpoint: string, body: Record<string, unknown>): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${endpoint}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Request failed' }));
    throw new ApiClientError(res.status, err.error || 'Request failed');
  }
  return res.json() as Promise<T>;
}

export const authService = {
  async signUp(email: string, password: string, displayName: string): Promise<void> {
    const data = await postAuth<{ token: string }>('/api/users/register', { email, password, displayName });
    localStorage.setItem(TOKEN_KEY, data.token);
  },

  async signIn(email: string, password: string): Promise<void> {
    const data = await postAuth<{ token: string }>('/api/users/login', { email, password });
    localStorage.setItem(TOKEN_KEY, data.token);
  },

  async signInWithGoogle(): Promise<void> {
    window.location.href = `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001'}/api/auth/google`;
  },

  async signInWithLinkedIn(): Promise<void> {
    window.location.href = `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001'}/api/auth/linkedin`;
  },

  async signInWithTikTok(): Promise<void> {
    window.location.href = `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001'}/api/auth/tiktok`;
  },

  async signOut(): Promise<void> {
    localStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem('commute_ng_vstatus');
  },

  setAccessToken(token: string): void {
    localStorage.setItem(TOKEN_KEY, token);
  },

  getAccessToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  },

  isAuthenticated(): boolean {
    const token = this.getAccessToken();
    if (!token) return false;
    const payload = decodeToken(token);
    if (!payload) return false;
    if (payload.exp && payload.exp * 1000 < Date.now()) {
      localStorage.removeItem(TOKEN_KEY);
      return false;
    }
    return true;
  },

  getCurrentUser(): TokenPayload | null {
    const token = this.getAccessToken();
    if (!token) return null;
    return decodeToken(token);
  },
};
