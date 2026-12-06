import { describe, it, expect, vi, beforeEach } from 'vitest';
import { cacheVerificationStatus, getCachedVerificationStatus } from '../../../router/index';

vi.mock('../../../services/authService', () => ({
  authService: {
    isAuthenticated: vi.fn(),
    getCurrentUid: vi.fn(() => null),
  },
}));

import { authService } from '../../../services/authService';

const mockUid = authService.getCurrentUid as ReturnType<typeof vi.fn>;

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
      mockUid.mockReturnValue(null);
      sessionStorage.setItem('commute_ng_vstatus', JSON.stringify({ tier: 'basic' }));
      expect(getCachedVerificationStatus()).toEqual({ tier: 'basic' });
    });

    it('does not leak a cached tier across users', () => {
      // User A caches their verification status.
      mockUid.mockReturnValue('user-a');
      cacheVerificationStatus({ tier: 'full' });
      expect(getCachedVerificationStatus()?.tier).toBe('full');

      // User B logs in on the same browser — must NOT see user A's cache.
      mockUid.mockReturnValue('user-b');
      expect(getCachedVerificationStatus()).toBeNull();

      // Still no leak the other direction.
      mockUid.mockReturnValue('user-a');
      expect(getCachedVerificationStatus()?.tier).toBe('full');
    });
  });
});
