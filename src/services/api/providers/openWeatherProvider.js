import { fetchWithResilience } from '../apiClient.js';

const OPENWEATHER_BASE = 'https://api.openweathermap.org/data/2.5';

export function isOpenWeatherConfigured() {
  const enabled = import.meta.env?.VITE_OPENWEATHER_ENABLED === 'true';
  const key = import.meta.env?.VITE_OPENWEATHER_API_KEY;
  return Boolean(enabled && key && key.trim().length > 8);
}

export function getOpenWeatherStatus() {
  return {
    configured: isOpenWeatherConfigured(),
    provider: 'OpenWeatherMap (Optional Adapter)',
    docsUrl: 'https://openweathermap.org/api',
  };
}

export async function fetchOpenWeatherCurrent({ latitude, longitude, signal } = {}) {
  if (!isOpenWeatherConfigured()) {
    return {
      available: false,
      reason: 'OpenWeather adapter is disabled or missing VITE_OPENWEATHER_API_KEY.',
      data: null,
    };
  }

  const key = (import.meta.env?.VITE_OPENWEATHER_API_KEY || '').trim();
  const res = await fetchWithResilience(
    `${OPENWEATHER_BASE}/weather`,
    {
      lat: latitude,
      lon: longitude,
      appid: key,
      units: 'metric',
    },
    {
      signal,
      cacheKey: `owm:current:${Number(latitude).toFixed(3)}:${Number(longitude).toFixed(3)}`,
      ttlMs: 10 * 60 * 1000,
      maxRetries: 1,
    }
  );

  return {
    available: true,
    data: {
      temperature: res.data?.main?.temp ?? null,
      feelsLike: res.data?.main?.feels_like ?? null,
      humidity: res.data?.main?.humidity ?? null,
      pressure: res.data?.main?.pressure ?? null,
      windSpeedKmh: res.data?.wind?.speed ? res.data.wind.speed * 3.6 : null,
      condition: res.data?.weather?.[0]?.description || '',
      stationName: res.data?.name || '',
    },
    meta: res.meta,
  };
}
