import { describe, it, expect, vi, beforeEach } from 'vitest';
import { api, ApiClientError } from '../../../lib/api';
import { authService } from '../../../services/authService';
import { sessionManager } from '../../../services/sessionManager';

vi.mock('../../../services/authService', () => ({
  authService: {
    getAccessToken: vi.fn(),
    refreshAccessToken: vi.fn(),
    signOut: vi.fn(),
  },
}));

vi.mock('../../../services/sessionManager', () => ({
  sessionManager: {
    handleExpiry: vi.fn(),
  },
}));

describe('api.request', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (authService.getAccessToken as any).mockReturnValue('test-token');
  });

  it('attaches Bearer token from authService', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ ok: true }), { status: 200 })
    );

    await api.request('/api/test');

    expect(fetchSpy).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: 'Bearer test-token',
        }),
      })
    );
    fetchSpy.mockRestore();
  });

  it('calls sessionManager.handleExpiry on 401', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 })
    );

    await expect(api.request('/api/test')).rejects.toThrow(ApiClientError);
    expect(sessionManager.handleExpiry).toHaveBeenCalledWith('/api/test');
    vi.restoreAllMocks();
  });
});

describe('handleResponse', () => {
  it('throws ApiClientError on non-2xx response', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ error: 'Not found' }), { status: 404 })
    );

    await expect(api.request('/api/test')).rejects.toThrow(ApiClientError);
    vi.restoreAllMocks();
  });
});

describe('ApiClientError', () => {
  it('stores statusCode, message, code', () => {
    const err = new ApiClientError(422, 'Validation failed', 'VALIDATION_ERROR');
    expect(err.statusCode).toBe(422);
    expect(err.message).toBe('Validation failed');
    expect(err.code).toBe('VALIDATION_ERROR');
    expect(err.name).toBe('ApiClientError');
  });

  it('extends Error', () => {
    const err = new ApiClientError(500, 'Server error');
    expect(err).toBeInstanceOf(Error);
  });
});
