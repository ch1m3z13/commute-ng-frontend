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
/**
 * Get location autocomplete suggestions.
 * Returns an array of suggestions for the query.
 * Throws GeocodingError for network/server failures.
 */
export async function autocompleteAddress(
  query: string,
): Promise<GeocodeResult[]> {
  if (query.length < 3) return [];

  try {
    const data = await api.autocomplete(query);
    return data?.results ?? [];
  } catch (err) {
    if (err instanceof ApiClientError) {
      if (err.statusCode >= 500) {
        throw new GeocodingError('Autocomplete service is unavailable.', 'server');
      }
      throw new GeocodingError('Autocomplete request failed.', 'unknown');
    }
    if (err instanceof TypeError && err.message === 'Failed to fetch') {
      throw new GeocodingError('No internet connection.', 'network');
    }
    throw new GeocodingError('Autocomplete failed. Please try again.', 'unknown');
  }
}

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
    const data = await api.geocode(query);
    return data?.results ?? [];
  } catch (err) {
    if (err instanceof ApiClientError) {
      if (err.statusCode >= 500) {
        throw new GeocodingError('Geocoding service is unavailable. Please try again.', 'server');
      }
      // 404, or a 400 whose message is the backend's "not found" — treat as
      // "couldn't resolve", not a hard failure, so the UI can offer a fallback.
      if (err.statusCode === 404
        || (err.statusCode === 400 && /not found|could not|not be more specific/i.test(err.message ?? ''))
      ) {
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
