/**
 * Pure unit conversion utilities.
 * Raw API values are stored in canonical SI/metric units:
 * - temperature: °C
 * - windSpeed: km/h
 * - precipitation: mm
 * - pressure: hPa
 * - visibility: meters
 * - elevation: meters
 */

export const UNIT_PRESETS = {
  metric: {
    temperature: 'c',
    wind: 'kmh',
    precipitation: 'mm',
    pressure: 'hpa',
    visibility: 'km',
  },
  imperial: {
    temperature: 'f',
    wind: 'mph',
    precipitation: 'in',
    pressure: 'inhg',
    visibility: 'mi',
  },
};

export function convertTemperature(celsius, unit = 'c') {
  if (celsius === null || celsius === undefined || Number.isNaN(Number(celsius))) return null;
  const val = Number(celsius);
  if (unit === 'f') return (val * 9) / 5 + 32;
  return val;
}

export function formatTemperature(celsius, unit = 'c', decimals = 0) {
  const converted = convertTemperature(celsius, unit);
  if (converted === null) return '—';
  const rounded = decimals === 0 ? Math.round(converted) : Number(converted.toFixed(decimals));
  return `${rounded}°${unit === 'f' ? 'F' : 'C'}`;
}

export function convertWindSpeed(kmh, unit = 'kmh') {
  if (kmh === null || kmh === undefined || Number.isNaN(Number(kmh))) return null;
  const val = Number(kmh);
  if (unit === 'mph') return val * 0.621371;
  if (unit === 'ms') return val / 3.6;
  return val;
}

export function formatWindSpeed(kmh, unit = 'kmh') {
  const converted = convertWindSpeed(kmh, unit);
  if (converted === null) return '—';
  const label = unit === 'mph' ? 'mph' : unit === 'ms' ? 'm/s' : 'km/h';
  const val = unit === 'ms' ? converted.toFixed(1) : Math.round(converted);
  return `${val} ${label}`;
}

export function convertPrecipitation(mm, unit = 'mm') {
  if (mm === null || mm === undefined || Number.isNaN(Number(mm))) return null;
  const val = Number(mm);
  if (unit === 'in') return val * 0.0393701;
  return val;
}

export function formatPrecipitation(mm, unit = 'mm') {
  const converted = convertPrecipitation(mm, unit);
  if (converted === null) return '—';
  if (unit === 'in') return `${converted.toFixed(2)} in`;
  return `${converted.toFixed(1)} mm`;
}

export function convertPressure(hpa, unit = 'hpa') {
  if (hpa === null || hpa === undefined || Number.isNaN(Number(hpa))) return null;
  const val = Number(hpa);
  if (unit === 'inhg') return val * 0.02953;
  return val;
}

export function formatPressure(hpa, unit = 'hpa') {
  const converted = convertPressure(hpa, unit);
  if (converted === null) return '—';
  if (unit === 'inhg') return `${converted.toFixed(2)} inHg`;
  return `${Math.round(converted)} hPa`;
}

export function formatVisibility(meters, unit = 'km') {
  if (meters === null || meters === undefined || Number.isNaN(Number(meters))) return '—';
  const m = Number(meters);
  if (unit === 'mi') {
    const miles = m / 1609.34;
    return `${miles.toFixed(1)} mi`;
  }
  const km = m / 1000;
  return `${km >= 10 ? Math.round(km) : km.toFixed(1)} km`;
}

export function getCompassDirection(degrees) {
  if (degrees === null || degrees === undefined || Number.isNaN(Number(degrees))) return '—';
  const dirs = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  const idx = Math.round((((Number(degrees) % 360) + 360) % 360) / 22.5) % 16;
  return dirs[idx];
}
