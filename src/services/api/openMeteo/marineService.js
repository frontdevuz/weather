import { normalizeCoordinates } from '../../../utils/validation.js';
import { fetchWithResilience } from '../apiClient.js';
import { validateMarineResponse } from '../responseValidators.js';

const MARINE_URL = 'https://marine-api.open-meteo.com/v1/marine';

export async function fetchMarineWeather({ latitude, longitude, forecastDays = 7, signal } = {}) {
  const coords = normalizeCoordinates(latitude, longitude);

  return fetchWithResilience(
    MARINE_URL,
    {
      latitude: coords.latitude,
      longitude: coords.longitude,
      timezone: 'auto',
      forecast_days: forecastDays,
      current: ['wave_height', 'wave_direction', 'wave_period', 'sea_surface_temperature'],
      hourly: ['wave_height', 'wave_direction', 'wave_period', 'sea_surface_temperature'],
      daily: ['wave_height_max', 'wave_direction_dominant', 'wave_period_max'],
    },
    {
      signal,
      cacheKey: `marine:${coords.latitude}:${coords.longitude}:${forecastDays}`,
      ttlMs: 20 * 60 * 1000,
      validator: validateMarineResponse,
    }
  );
}
