import { ApiClientError } from '../lib/api';
import { sessionCache } from './sessionCache';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';
const TOKEN_KEY = 'commute_ng_token';
const REFRESH_TOKEN_KEY = 'commute_ng_refresh_token';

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
  async signUp(email: string, password: string): Promise<void> {
    // Clear the previous browser session's cached state so it can't leak across users.
    const priorUid = this.getCurrentUid();
    const data = await postAuth<{ token: string; refreshToken: string }>('/api/users/register', { email, password });
    localStorage.setItem(TOKEN_KEY, data.token);
    localStorage.setItem(REFRESH_TOKEN_KEY, data.refreshToken);
    if (priorUid) sessionCache.clearUser(priorUid);
    sessionCache.clearUser(null); // drop any untagged legacy entries
  },

  async signIn(email: string, password: string): Promise<void> {
    // Clear the previous browser session's cached state so it can't leak across users.
    const priorUid = this.getCurrentUid();
    const data = await postAuth<{ token: string; refreshToken: string }>('/api/users/login', { email, password });
    localStorage.setItem(TOKEN_KEY, data.token);
    localStorage.setItem(REFRESH_TOKEN_KEY, data.refreshToken);
    if (priorUid) sessionCache.clearUser(priorUid);
    sessionCache.clearUser(null); // drop any untagged legacy entries
  },

  async signOut(): Promise<void> {
    const uid = this.getCurrentUid();
    const refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY);
    if (refreshToken) {
      try {
        const token = localStorage.getItem(TOKEN_KEY);
        await fetch(`${API_BASE_URL}/api/users/logout`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({ refreshToken }),
        });
      } catch {
        // Best effort — revoke server-side, ignore errors
      }
    }
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    // Purge this user's scoped session cache (and any untagged legacy entries).
    sessionCache.clearUser(uid);
    sessionCache.clearUser(null);
  },

  setAccessToken(token: string): void {
    localStorage.setItem(TOKEN_KEY, token);
  },

  setRefreshToken(token: string): void {
    localStorage.setItem(REFRESH_TOKEN_KEY, token);
  },

  getAccessToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  },

  getRefreshToken(): string | null {
    return localStorage.getItem(REFRESH_TOKEN_KEY);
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

  isAccessTokenExpired(): boolean {
    const token = this.getAccessToken();
    if (!token) return true;
    const payload = decodeToken(token);
    if (!payload || !payload.exp) return true;
    return payload.exp * 1000 < Date.now();
  },

  getCurrentUser(): TokenPayload | null {
    const token = this.getAccessToken();
    if (!token) return null;
    return decodeToken(token);
  },

  getCurrentUid(): string | null {
    return this.getCurrentUser()?.uid ?? null;
  },

  async refreshAccessToken(): Promise<string | null> {
    const refreshToken = this.getRefreshToken();
    if (!refreshToken) return null;

    try {
      const res = await fetch(`${API_BASE_URL}/api/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      });
      if (!res.ok) {
        this.signOut();
        return null;
      }
      const data = await res.json() as { accessToken: string; refreshToken: string };
      localStorage.setItem(TOKEN_KEY, data.accessToken);
      localStorage.setItem(REFRESH_TOKEN_KEY, data.refreshToken);
      return data.accessToken;
    } catch {
      this.signOut();
      return null;
    }
  },
};
