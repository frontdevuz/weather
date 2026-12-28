import { normalizeCoordinates } from '../../../utils/validation.js';
import { fetchWithResilience } from '../apiClient.js';
import { validateForecastResponse } from '../responseValidators.js';

const FORECAST_BASE_URL = 'https://api.open-meteo.com/v1/forecast';

export async function fetchForecast({
  latitude,
  longitude,
  forecastDays = 7,
  signal,
  forceRefresh = false,
} = {}) {
  const coords = normalizeCoordinates(latitude, longitude);
  const clampedDays = Math.min(16, Math.max(1, Number(forecastDays) || 7));

  const params = {
    latitude: coords.latitude,
    longitude: coords.longitude,
    timezone: 'auto',
    forecast_days: clampedDays,
    current: [
      'temperature_2m',
      'relative_humidity_2m',
      'apparent_temperature',
      'is_day',
      'precipitation',
      'rain',
      'showers',
      'snowfall',
      'weather_code',
      'cloud_cover',
      'pressure_msl',
      'surface_pressure',
      'wind_speed_10m',
      'wind_direction_10m',
      'wind_gusts_10m',
    ],
    hourly: [
      'temperature_2m',
      'relative_humidity_2m',
      'dew_point_2m',
      'apparent_temperature',
      'precipitation_probability',
      'precipitation',
      'rain',
      'showers',
      'snowfall',
      'weather_code',
      'pressure_msl',
      'surface_pressure',
      'cloud_cover',
      'visibility',
      'wind_speed_10m',
      'wind_direction_10m',
      'wind_gusts_10m',
      'uv_index',
      'is_day',
    ],
    daily: [
      'weather_code',
      'temperature_2m_max',
      'temperature_2m_min',
      'apparent_temperature_max',
      'apparent_temperature_min',
      'sunrise',
      'sunset',
      'daylight_duration',
      'uv_index_max',
      'precipitation_sum',
      'rain_sum',
      'showers_sum',
      'snowfall_sum',
      'precipitation_probability_max',
      'wind_speed_10m_max',
      'wind_gusts_10m_max',
      'wind_direction_10m_dominant',
    ],
  };

  return fetchWithResilience(FORECAST_BASE_URL, params, {
    signal,
    cacheKey: `forecast:${coords.latitude}:${coords.longitude}:${clampedDays}`,
    ttlMs: 60 * 1000,
    forceRefresh,
    validator: validateForecastResponse,
  });
}
