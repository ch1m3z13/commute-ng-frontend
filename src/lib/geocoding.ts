import { api, ApiClientError } from './api';
import type { GeocodeResult } from '../types/api';

export class GeocodingError extends Error {
  constructor(
    message: string,
    public readonly kind: 'network' | 'not_found' | 'server' | 'unknown'
  ) {
    super(message);
    this.name = 'GeocodingError';
  }
}

/**
 * Geocode an address query into location results.
 * Returns empty array for no results.
 * Throws GeocodingError for network/server failures.
 */
export async function geocodeAddress(query: string): Promise<GeocodeResult[]> {
  if (query.length < 3) return [];

  try {
    const data = await api.geocode<{ results: GeocodeResult[] }>(query);
    return data?.results ?? [];
  } catch (err) {
    if (err instanceof ApiClientError) {
      if (err.statusCode >= 500) {
        throw new GeocodingError('Geocoding service is unavailable. Please try again.', 'server');
      }
      if (err.statusCode === 404) {
        return [];
      }
      // 401 is handled by sessionManager in api.ts, but if it reaches here
      throw new GeocodingError('Geocoding request failed.', 'unknown');
    }
    if (err instanceof TypeError && err.message === 'Failed to fetch') {
      throw new GeocodingError('No internet connection. Check your network and try again.', 'network');
    }
    throw new GeocodingError('Geocoding failed. Please try again.', 'unknown');
  }
}
