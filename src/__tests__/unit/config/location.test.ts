import { describe, it, expect } from 'vitest';
import { getDefaultCity, getCityById, getCityIds } from '../../../config/location';

describe('getDefaultCity', () => {
  it('returns Abuja (default=true)', () => {
    const city = getDefaultCity();
    expect(city.id).toBe('abuja');
    expect(city.default).toBe(true);
  });
});

describe('getCityById', () => {
  it('returns city by id', () => {
    const city = getCityById('lagos');
    expect(city?.name).toBe('Lagos');
  });

  it('returns undefined for unknown id', () => {
    expect(getCityById('unknown')).toBeUndefined();
  });
});

describe('getCityIds', () => {
  it('returns array of all city ids', () => {
    const ids = getCityIds();
    expect(ids).toContain('abuja');
    expect(ids).toContain('lagos');
    expect(ids).toContain('port-harcourt');
    expect(ids).toContain('kano');
  });
});
