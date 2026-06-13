import { describe, it, expect, vi, beforeEach } from 'vitest';
import { sessionManager } from '../../../services/sessionManager';
import { authService } from '../../../services/authService';

vi.mock('../../../services/authService', () => ({
  authService: {
    signOut: vi.fn(),
  },
}));

describe('sessionManager', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    sessionManager.clear();
  });

  describe('handleExpiry', () => {
    it('sets state to expired', () => {
      sessionManager.handleExpiry('/test');
      expect(sessionManager.getState().status).toBe('expired');
      expect(sessionManager.getState().returnUrl).toBe('/test');
    });

    it('calls authService.signOut', () => {
      sessionManager.handleExpiry();
      expect(authService.signOut).toHaveBeenCalled();
    });

    it('emits expired event', () => {
      const listener = vi.fn();
      sessionManager.on('expired', listener);
      sessionManager.handleExpiry();
      expect(listener).toHaveBeenCalled();
    });
  });

  describe('on / off', () => {
    it('registers and calls listener', () => {
      const listener = vi.fn();
      sessionManager.on('expired', listener);
      sessionManager.handleExpiry();
      expect(listener).toHaveBeenCalledTimes(1);
    });

    it('unregister prevents future calls', () => {
      const listener = vi.fn();
      const unsubscribe = sessionManager.on('expired', listener);
      unsubscribe();
      sessionManager.handleExpiry();
      expect(listener).not.toHaveBeenCalled();
    });
  });

  describe('clear', () => {
    it('resets state to active', () => {
      sessionManager.handleExpiry();
      sessionManager.clear();
      expect(sessionManager.getState().status).toBe('active');
    });
  });

  describe('handleInvalidToken', () => {
    it('emits invalid event', () => {
      const listener = vi.fn();
      sessionManager.on('invalid', listener);
      sessionManager.handleInvalidToken();
      expect(listener).toHaveBeenCalled();
    });
  });

  describe('handleUnauthorized', () => {
    it('emits unauthorized event', () => {
      const listener = vi.fn();
      sessionManager.on('unauthorized', listener);
      sessionManager.handleUnauthorized();
      expect(listener).toHaveBeenCalled();
    });
  });
});
