import { describe, it, expect, vi, beforeEach } from 'vitest';
import { geocodeAddress, GeocodingError } from '../../../lib/geocoding';
import { api } from '../../../lib/api';

vi.mock('../../../lib/api', () => ({
  api: {
    geocode: vi.fn(),
  },
  ApiClientError: class ApiClientError extends Error {
    constructor(public statusCode: number, message: string, public code?: string) {
      super(message);
      this.name = 'ApiClientError';
    }
  },
}));

describe('geocodeAddress', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns results from API', async () => {
    (api.geocode as any).mockResolvedValueOnce({ results: [{ lat: 9.0, lng: 7.5, display_name: 'Test' }] });
    const results = await geocodeAddress('Test Address');
    expect(results).toHaveLength(1);
    expect(results[0].lat).toBe(9.0);
  });

  it('returns empty for short queries (<3 chars)', async () => {
    const results = await geocodeAddress('ab');
    expect(results).toEqual([]);
    expect(api.geocode).not.toHaveBeenCalled();
  });

  it('throws GeocodingError for server error', async () => {
    const err = new Error('Server error');
    (err as any).statusCode = 500;
    (api.geocode as any).mockRejectedValueOnce(err);
    await expect(geocodeAddress('Test Address')).rejects.toThrow(GeocodingError);
  });

  it('returns empty for 404', async () => {
    const err = new Error('Not found');
    (err as any).statusCode = 404;
    (api.geocode as any).mockRejectedValueOnce(err);
    const results = await geocodeAddress('Test Address');
    expect(results).toEqual([]);
  });
});
