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

export const authService = {
  async signUp(email: string, password: string, displayName: string): Promise<void> {
    const res = await fetch(`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001'}/api/users/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, displayName }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Registration failed' }));
      throw new Error(err.error || 'Registration failed');
    }
    const data = await res.json();
    localStorage.setItem(TOKEN_KEY, data.token);
  },

  async signIn(email: string, password: string): Promise<void> {
    const res = await fetch(`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001'}/api/users/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Login failed' }));
      throw new Error(err.error || 'Login failed');
    }
    const data = await res.json();
    localStorage.setItem(TOKEN_KEY, data.token);
  },

  async signInWithGoogle(): Promise<void> {
    // For MVP: redirect to backend OAuth endpoint (to be implemented)
    // window.location.href = `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001'}/api/auth/google`;
    throw new Error('Google sign-in coming soon. Use email/password.');
  },

  async signInWithLinkedIn(): Promise<void> {
    // For MVP: redirect to backend OAuth endpoint (to be implemented)
    // window.location.href = `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001'}/api/auth/linkedin`;
    throw new Error('LinkedIn sign-in coming soon. Use email/password.');
  },

  async signOut(): Promise<void> {
    localStorage.removeItem(TOKEN_KEY);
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
