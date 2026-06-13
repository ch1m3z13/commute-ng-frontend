import { describe, it, expect, vi, beforeEach } from 'vitest';
import { cacheVerificationStatus, getCachedVerificationStatus } from '../../../router/index';
import { authService } from '../../../services/authService';

vi.mock('../../../services/authService', () => ({
  authService: {
    isAuthenticated: vi.fn(),
  },
}));

describe('router helpers', () => {
  beforeEach(() => {
    sessionStorage.clear();
  });

  describe('cacheVerificationStatus', () => {
    it('stores status in sessionStorage', () => {
      cacheVerificationStatus({ tier: 'full', emailVerified: true });
      const cached = getCachedVerificationStatus();
      expect(cached?.tier).toBe('full');
    });
  });

  describe('getCachedVerificationStatus', () => {
    it('returns null when no cache', () => {
      expect(getCachedVerificationStatus()).toBeNull();
    });

    it('returns parsed status when cached', () => {
      sessionStorage.setItem('commute_ng_vstatus', JSON.stringify({ tier: 'basic' }));
      expect(getCachedVerificationStatus()).toEqual({ tier: 'basic' });
    });
  });
});
