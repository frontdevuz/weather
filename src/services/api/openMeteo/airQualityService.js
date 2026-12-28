import { normalizeCoordinates } from '../../../utils/validation.js';
import { fetchWithResilience } from '../apiClient.js';
import { validateAirQualityResponse } from '../responseValidators.js';

const AIR_QUALITY_URL = 'https://air-quality-api.open-meteo.com/v1/air-quality';

export async function fetchAirQuality({
  latitude,
  longitude,
  forecastDays = 3,
  signal,
  forceRefresh = false,
} = {}) {
  const coords = normalizeCoordinates(latitude, longitude);

  return fetchWithResilience(
    AIR_QUALITY_URL,
    {
      latitude: coords.latitude,
      longitude: coords.longitude,
      timezone: 'auto',
      forecast_days: forecastDays,
      current: [
        'european_aqi',
        'us_aqi',
        'pm10',
        'pm2_5',
        'carbon_monoxide',
        'nitrogen_dioxide',
        'sulphur_dioxide',
        'ozone',
        'dust',
        'uv_index',
        'aerosol_optical_depth',
      ],
      hourly: [
        'pm10',
        'pm2_5',
        'carbon_monoxide',
        'nitrogen_dioxide',
        'sulphur_dioxide',
        'ozone',
        'dust',
        'aerosol_optical_depth',
        'european_aqi',
        'us_aqi',
        'alder_pollen',
        'birch_pollen',
        'grass_pollen',
        'mugwort_pollen',
        'olive_pollen',
        'ragweed_pollen',
      ],
    },
    {
      signal,
      cacheKey: `aqi:${coords.latitude}:${coords.longitude}:${forecastDays}`,
      ttlMs: 2 * 60 * 1000,
      forceRefresh,
      validator: validateAirQualityResponse,
    }
  );
}
