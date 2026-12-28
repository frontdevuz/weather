import { describe, expect, it } from 'vitest';
import {
  convertPrecipitation,
  convertPressure,
  convertTemperature,
  convertWindSpeed,
  formatTemperature,
  formatWindSpeed,
  getCompassDirection,
} from '../../utils/units.js';
import { isValidCoordinate, sanitizeSearchQuery } from '../../utils/validation.js';

describe('Unit conversions and validation', () => {
  it('converts temperature between Celsius and Fahrenheit accurately', () => {
    expect(convertTemperature(0, 'f')).toBe(32);
    expect(convertTemperature(100, 'f')).toBe(212);
    expect(formatTemperature(25, 'c')).toBe('25°C');
    expect(formatTemperature(25, 'f')).toBe('77°F');
  });

  it('converts wind speed across km/h, mph, and m/s', () => {
    expect(convertWindSpeed(36, 'ms')).toBeCloseTo(10, 4);
    expect(convertWindSpeed(100, 'mph')).toBeCloseTo(62.1371, 3);
    expect(formatWindSpeed(36, 'ms')).toBe('10.0 m/s');
  });

  it('converts precipitation and pressure', () => {
    expect(convertPrecipitation(25.4, 'in')).toBeCloseTo(1, 2);
    expect(convertPressure(1013.25, 'inhg')).toBeCloseTo(29.92, 1);
  });

  it('maps compass degrees to cardinal directions', () => {
    expect(getCompassDirection(0)).toBe('N');
    expect(getCompassDirection(90)).toBe('E');
    expect(getCompassDirection(180)).toBe('S');
    expect(getCompassDirection(270)).toBe('W');
  });

  it('validates coordinates and sanitizes search input', () => {
    expect(isValidCoordinate(41.2995, 69.2401)).toBe(true);
    expect(isValidCoordinate(95, 10)).toBe(false);
    expect(isValidCoordinate(0, 185)).toBe(false);
    expect(sanitizeSearchQuery('  <Tashkent>  ')).toBe('Tashkent');
  });
});
