import { normalizeCoordinates } from '../../../utils/validation.js';
import { fetchWithResilience } from '../apiClient.js';

const CLIMATE_URL = 'https://climate-api.open-meteo.com/v1/climate';

export async function fetchClimateProjections({
  latitude,
  longitude,
  startDate = '2025-01-01',
  endDate = '2050-12-31',
  models = 'EC_Earth3P_HR',
  signal,
} = {}) {
  const coords = normalizeCoordinates(latitude, longitude);

  return fetchWithResilience(
    CLIMATE_URL,
    {
      latitude: coords.latitude,
      longitude: coords.longitude,
      start_date: startDate,
      end_date: endDate,
      models,
      daily: [
        'temperature_2m_mean',
        'temperature_2m_max',
        'temperature_2m_min',
        'precipitation_sum',
      ],
    },
    {
      signal,
      cacheKey: `climate:${coords.latitude}:${coords.longitude}:${startDate}:${endDate}:${models}`,
      ttlMs: 12 * 60 * 60 * 1000,
    }
  );
}
