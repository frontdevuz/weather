import { normalizeCoordinates } from '../../../utils/validation.js';
import { fetchWithResilience } from '../apiClient.js';
import { validateFloodResponse } from '../responseValidators.js';

const FLOOD_URL = 'https://flood-api.open-meteo.com/v1/flood';

export async function fetchFloodDischarge({
  latitude,
  longitude,
  pastDays = 14,
  forecastDays = 30,
  signal,
} = {}) {
  const coords = normalizeCoordinates(latitude, longitude);

  return fetchWithResilience(
    FLOOD_URL,
    {
      latitude: coords.latitude,
      longitude: coords.longitude,
      past_days: pastDays,
      forecast_days: forecastDays,
      daily: [
        'river_discharge',
        'river_discharge_mean',
        'river_discharge_max',
        'river_discharge_min',
      ],
    },
    {
      signal,
      cacheKey: `flood:${coords.latitude}:${coords.longitude}:${pastDays}:${forecastDays}`,
      ttlMs: 30 * 60 * 1000,
      validator: validateFloodResponse,
    }
  );
}
