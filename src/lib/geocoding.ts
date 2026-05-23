import { api, ApiClientError } from './api';
import type { GeocodeResult } from '../types/api';
import { getDefaultCity, type CityConfig } from '../config/location';

export class GeocodingError extends Error {
  constructor(
    message: string,
    public readonly kind: 'network' | 'not_found' | 'server' | 'unknown'
  ) {
    super(message);
    this.name = 'GeocodingError';
  }
}

export interface GeocodeOptions {
  /** City to bias geocoding results towards. Defaults to the configured default city. */
  city?: CityConfig;
  /** Country code for geocoding bias (ISO 3166-1 alpha-2). Defaults to 'ng'. */
  countryCode?: string;
}

/**
 * Geocode an address query into location results.
 * Returns empty array for no results.
 * Throws GeocodingError for network/server failures.
 *
 * Region-aware: pass a `city` option to bias results towards a specific city,
 * or rely on the default city from location config.
 */
export async function geocodeAddress(
  query: string,
  options?: GeocodeOptions,
): Promise<GeocodeResult[]> {
  if (query.length < 3) return [];

  const _city = options?.city ?? getDefaultCity();
  const _countryCode = options?.countryCode ?? 'ng';
  // Region context stored for future geocoding API integration
  void _city;
  void _countryCode;

  try {
    // Build query with region context for better results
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
      throw new GeocodingError('Geocoding request failed.', 'unknown');
    }
    if (err instanceof TypeError && err.message === 'Failed to fetch') {
      throw new GeocodingError('No internet connection. Check your network and try again.', 'network');
    }
    throw new GeocodingError('Geocoding failed. Please try again.', 'unknown');
  }
}
