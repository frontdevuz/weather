import { normalizeCoordinates } from '../../../utils/validation.js';
import { fetchWithResilience } from '../apiClient.js';

const ELEVATION_URL = 'https://api.open-meteo.com/v1/elevation';

export async function fetchElevation({ latitude, longitude, signal } = {}) {
  const coords = normalizeCoordinates(latitude, longitude);

  const response = await fetchWithResilience(
    ELEVATION_URL,
    {
      latitude: coords.latitude,
      longitude: coords.longitude,
    },
    {
      signal,
      cacheKey: `elevation:${coords.latitude}:${coords.longitude}`,
      ttlMs: 24 * 60 * 60 * 1000,
    }
  );

  const elevation = Array.isArray(response.data?.elevation) ? response.data.elevation[0] : null;
  return {
    elevation: elevation !== undefined && elevation !== null ? Number(elevation) : null,
    meta: response.meta,
  };
}
