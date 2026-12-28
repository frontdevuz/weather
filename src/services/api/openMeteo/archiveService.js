import { normalizeCoordinates } from '../../../utils/validation.js';
import { fetchWithResilience } from '../apiClient.js';
import { validateArchiveResponse } from '../responseValidators.js';

const ARCHIVE_URL = 'https://archive-api.open-meteo.com/v1/archive';

export async function fetchHistoricalWeather({
  latitude,
  longitude,
  startDate,
  endDate,
  signal,
} = {}) {
  const coords = normalizeCoordinates(latitude, longitude);

  return fetchWithResilience(
    ARCHIVE_URL,
    {
      latitude: coords.latitude,
      longitude: coords.longitude,
      start_date: startDate,
      end_date: endDate,
      timezone: 'auto',
      daily: [
        'weather_code',
        'temperature_2m_max',
        'temperature_2m_min',
        'temperature_2m_mean',
        'precipitation_sum',
        'rain_sum',
        'snowfall_sum',
        'wind_speed_10m_max',
      ],
    },
    {
      signal,
      cacheKey: `archive:${coords.latitude}:${coords.longitude}:${startDate}:${endDate}`,
      ttlMs: 60 * 60 * 1000,
      validator: validateArchiveResponse,
    }
  );
}
