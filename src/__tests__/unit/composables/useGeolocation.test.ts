import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { useGeolocation } from '../../../composables/useGeolocation';

vi.mock('../../../lib/api', () => ({
  api: {
    geocode: vi.fn(),
  },
}));

describe('useGeolocation', () => {
  let geoSpy: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    vi.clearAllMocks();
    geoSpy = vi.fn();
    vi.stubGlobal('navigator', {
      geolocation: {
        getCurrentPosition: geoSpy,
      },
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns initial state', () => {
    const { loading, error, position } = useGeolocation();
    expect(loading.value).toBe(false);
    expect(error.value).toBe('');
    expect(position.value).toBeNull();
  });

  it('locate resolves with position on success', async () => {
    geoSpy.mockImplementation((success: PositionCallback) => {
      success({
        coords: { latitude: 9.1333, longitude: 7.5000, accuracy: 10, altitude: null, altitudeAccuracy: null, heading: null, speed: null, toJSON: () => ({}) },
        timestamp: Date.now(),
      } as GeolocationPosition);
    });

    const { locate, position, loading, error } = useGeolocation();
    const result = await locate();

    expect(result).toEqual({ lat: 9.1333, lng: 7.5000 });
    expect(position.value).toEqual({ lat: 9.1333, lng: 7.5000 });
    expect(loading.value).toBe(false);
    expect(error.value).toBe('');
  });

  it('locate sets error on permission denied', async () => {
    geoSpy.mockImplementation((_success: unknown, fail: PositionErrorCallback) => {
      fail({ code: 1, message: 'User denied Geolocation', PERMISSION_DENIED: 1, POSITION_UNAVAILABLE: 2, TIMEOUT: 3 } as GeolocationPositionError);
    });

    const { locate, error } = useGeolocation();
    const result = await locate();

    expect(result).toBeNull();
    expect(error.value).toContain('denied');
  });

  it('locate sets error when geolocation is not supported', async () => {
    vi.stubGlobal('navigator', { geolocation: undefined });

    const { locate, error } = useGeolocation();
    const result = await locate();

    expect(result).toBeNull();
    expect(error.value).toContain('not supported');
  });

  it('locate sets error on timeout', async () => {
    geoSpy.mockImplementation((_success: unknown, fail: PositionErrorCallback) => {
      fail({ code: 3, message: 'Timeout', PERMISSION_DENIED: 1, POSITION_UNAVAILABLE: 2, TIMEOUT: 3 } as GeolocationPositionError);
    });

    const { locate, error } = useGeolocation();
    const result = await locate();

    expect(result).toBeNull();
    expect(error.value).toContain('timed out');
  });

  it('locate sets error on position unavailable', async () => {
    geoSpy.mockImplementation((_success: unknown, fail: PositionErrorCallback) => {
      fail({ code: 2, message: 'Unavailable', PERMISSION_DENIED: 1, POSITION_UNAVAILABLE: 2, TIMEOUT: 3 } as GeolocationPositionError);
    });

    const { locate, error } = useGeolocation();
    const result = await locate();

    expect(result).toBeNull();
    expect(error.value).toContain('unavailable');
  });
});
