import { describe, it, expect, vi, beforeEach } from 'vitest';
import { geocodeAddress, autocompleteAddress, GeocodingError } from '../../../lib/geocoding';
import { api, ApiClientError } from '../../../lib/api';

vi.mock('../../../lib/api', () => ({
  api: {
    geocode: vi.fn(),
    autocomplete: vi.fn(),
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
    (api.geocode as any).mockResolvedValueOnce({ results: [{ lat: 9.0, lng: 7.5, displayName: 'Test' }] });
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
    (api.geocode as any).mockRejectedValueOnce(new ApiClientError(404, 'Not found'));
    const results = await geocodeAddress('Test Address');
    expect(results).toEqual([]);
  });
});

describe('autocompleteAddress', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns empty for short queries (<3 chars)', async () => {
    const results = await autocompleteAddress('ab');
    expect(results).toEqual([]);
    expect(api.autocomplete).not.toHaveBeenCalled();
  });

  it('returns results from API', async () => {
    (api.autocomplete as any).mockResolvedValueOnce({
      results: [
        { lat: 9.1333, lng: 7.5, displayName: 'Dutse, Abuja' },
        { lat: 9.14, lng: 7.51, displayName: 'Dutse Junction, Abuja' },
      ],
    });
    const results = await autocompleteAddress('Dutse');
    expect(results).toHaveLength(2);
    expect(results[0].displayName).toBe('Dutse, Abuja');
  });

  it('returns empty array when API returns null results', async () => {
    (api.autocomplete as any).mockResolvedValueOnce(null);
    const results = await autocompleteAddress('Unknown Place');
    expect(results).toEqual([]);
  });

  it('throws GeocodingError for network failure', async () => {
    (api.autocomplete as any).mockRejectedValueOnce(new TypeError('Failed to fetch'));
    await expect(autocompleteAddress('Test Address')).rejects.toThrow(GeocodingError);
  });

  it('throws GeocodingError for server error', async () => {
    const err = new Error('Server error');
    (err as any).statusCode = 500;
    (api.autocomplete as any).mockRejectedValueOnce(err);
    await expect(autocompleteAddress('Test Address')).rejects.toThrow(GeocodingError);
  });
});
