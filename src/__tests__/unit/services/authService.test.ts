import { describe, it, expect, vi, beforeEach } from 'vitest';
import { authService } from '../../../services/authService';

const TOKEN_KEY = 'commute_ng_token';

function makeJwt(payload: Record<string, unknown>, expiresIn = 3600): string {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const exp = Math.floor(Date.now() / 1000) + expiresIn;
  const body = btoa(JSON.stringify({ ...payload, exp }));
  const signature = 'fake-signature';
  return `${header}.${body}.${signature}`;
}

describe('authService', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  describe('signUp', () => {
    it('calls POST /api/users/register and stores token', async () => {
      const token = makeJwt({ uid: 'new-user' });
      vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
        new Response(JSON.stringify({ token, uid: 'new-user' }), { status: 200 })
      );

      await authService.signUp('test@example.com', 'password123', 'Test User');
      expect(localStorage.getItem(TOKEN_KEY)).toBe(token);
      vi.restoreAllMocks();
    });
  });

  describe('signIn', () => {
    it('calls POST /api/users/login and stores token', async () => {
      const token = makeJwt({ uid: 'test-user' });
      vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
        new Response(JSON.stringify({ token, uid: 'test-user' }), { status: 200 })
      );

      await authService.signIn('test@example.com', 'password');
      expect(localStorage.getItem(TOKEN_KEY)).toBe(token);
      vi.restoreAllMocks();
    });
  });

  describe('signOut', () => {
    it('removes token from localStorage', () => {
      localStorage.setItem(TOKEN_KEY, 'some-token');
      authService.signOut();
      expect(localStorage.getItem(TOKEN_KEY)).toBeNull();
    });

    it('removes vstatus from sessionStorage', () => {
      sessionStorage.setItem('commute_ng_vstatus', 'some-data');
      authService.signOut();
      expect(sessionStorage.getItem('commute_ng_vstatus')).toBeNull();
    });
  });

  describe('isAuthenticated', () => {
    it('returns true for valid non-expired token', () => {
      const token = makeJwt({ uid: 'user1' }, 3600);
      localStorage.setItem(TOKEN_KEY, token);
      expect(authService.isAuthenticated()).toBe(true);
    });

    it('returns false for expired token', () => {
      const token = makeJwt({ uid: 'user1' }, -3600);
      localStorage.setItem(TOKEN_KEY, token);
      expect(authService.isAuthenticated()).toBe(false);
    });

    it('returns false when no token stored', () => {
      expect(authService.isAuthenticated()).toBe(false);
    });

    it('returns false for malformed token', () => {
      localStorage.setItem(TOKEN_KEY, 'not.a.jwt');
      expect(authService.isAuthenticated()).toBe(false);
    });
  });

  describe('getAccessToken / setAccessToken', () => {
    it('stores and retrieves token from localStorage', () => {
      authService.setAccessToken('my-token');
      expect(authService.getAccessToken()).toBe('my-token');
    });

    it('returns null when no token', () => {
      expect(authService.getAccessToken()).toBeNull();
    });
  });

  describe('getCurrentUser', () => {
    it('decodes token payload', () => {
      const token = makeJwt({ uid: 'user1', email: 'test@test.com' });
      localStorage.setItem(TOKEN_KEY, token);
      const user = authService.getCurrentUser();
      expect(user?.uid).toBe('user1');
      expect(user?.email).toBe('test@test.com');
    });

    it('returns null for no token', () => {
      expect(authService.getCurrentUser()).toBeNull();
    });
  });
});
