export interface CityConfig {
  id: string;
  name: string;
  state: string;
  country: string;
  default?: boolean;
  /** Sample locations for placeholder text and geocoding bias */
  samplePickup: string;
  sampleDestination: string;
  /** Geocoding bounding box: [south, west, north, east] */
  bbox?: [number, number, number, number];
}

export interface LocationConfig {
  countryCode: string;
  countryName: string;
  /** Default country code for phone numbers */
  phonePrefix: string;
  cities: CityConfig[];
}

export const locationConfig: LocationConfig = {
  countryCode: 'NG',
  countryName: 'Nigeria',
  phonePrefix: '+234',
  cities: [
    {
      id: 'abuja',
      name: 'Abuja',
      state: 'Federal Capital Territory',
      country: 'Nigeria',
      default: true,
      samplePickup: 'e.g. Bwari, Kubwa, Lugbe',
      sampleDestination: 'e.g. Federal Secretariat, NAFDAC HQ',
      bbox: [8.4, 6.8, 9.1, 7.6], // rough FCT bbox
    },
    {
      id: 'lagos',
      name: 'Lagos',
      state: 'Lagos',
      country: 'Nigeria',
      samplePickup: 'e.g. Ozumba Mbadiwe, Victoria Island',
      sampleDestination: 'e.g. Lekki Phase 1',
      bbox: [6.4, 3.3, 6.7, 3.6],
    },
    {
      id: 'port-harcourt',
      name: 'Port Harcourt',
      state: 'Rivers',
      country: 'Nigeria',
      samplePickup: 'e.g. GRA Phase 2',
      sampleDestination: 'e.g. Trans Amadi',
    },
    {
      id: 'kano',
      name: 'Kano',
      state: 'Kano',
      country: 'Nigeria',
      samplePickup: 'e.g. Bompai Industrial Area',
      sampleDestination: 'e.g. Audu Bako Secretariat',
    },
  ],
};

/** Get the default city (Abuja for launch) */
export function getDefaultCity(): CityConfig {
  return locationConfig.cities.find(c => c.default) ?? locationConfig.cities[0];
}

/** Get city by ID */
export function getCityById(id: string): CityConfig | undefined {
  return locationConfig.cities.find(c => c.id === id);
}

/** Get all available city IDs */
export function getCityIds(): string[] {
  return locationConfig.cities.map(c => c.id);
}
