import { ref } from 'vue';
import { api } from '../lib/api';

interface GeolocationPosition {
  lat: number;
  lng: number;
}

export function useGeolocation() {
  const loading = ref(false);
  const error = ref('');
  const position = ref<GeolocationPosition | null>(null);

  async function locate(): Promise<GeolocationPosition | null> {
    loading.value = true;
    error.value = '';
    position.value = null;

    if (!navigator.geolocation) {
      error.value = 'Geolocation is not supported by your device.';
      loading.value = false;
      return null;
    }

    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        async (geo) => {
          const pos = { lat: geo.coords.latitude, lng: geo.coords.longitude };
          position.value = pos;
          loading.value = false;
          resolve(pos);
        },
        (err) => {
          loading.value = false;
          switch (err.code) {
            case err.PERMISSION_DENIED:
              error.value = 'Location access denied. Please enable location permissions or enter your address manually.';
              break;
            case err.POSITION_UNAVAILABLE:
              error.value = 'Location unavailable. Please enter your address manually.';
              break;
            case err.TIMEOUT:
              error.value = 'Location request timed out. Please try again or enter your address manually.';
              break;
            default:
              error.value = 'Could not get your location. Please enter your address manually.';
          }
          resolve(null);
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
      );
    });
  }

  async function reverseGeocode(lat: number, lng: number): Promise<string | null> {
    try {
      const data = await api.geocode(`${lat},${lng}`);
      return data?.results?.[0]?.displayName ?? null;
    } catch {
      return null;
    }
  }

  return { loading, error, position, locate, reverseGeocode };
}
