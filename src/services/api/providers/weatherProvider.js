import { fetchAirQuality } from '../openMeteo/airQualityService.js';
import { fetchElevation } from '../openMeteo/elevationService.js';
import { fetchForecast } from '../openMeteo/forecastService.js';
import { fetchOpenWeatherCurrent, isOpenWeatherConfigured } from './openWeatherProvider.js';
import {
  normalizeAirQuality,
  normalizeForecast,
} from '../../weatherNormalizer.js';

/**
 * Primary Weather Provider orchestrator.
 * Defaults to Open-Meteo and optionally supplements with OpenWeather when configured.
 */
export async function fetchUnifiedWeatherBundle({
  location,
  forecastDays = 7,
  signal,
  forceRefresh = false,
}) {
  const { latitude, longitude } = location;

  const [forecastRes, aqiRes, elevationRes, openWeatherRes] = await Promise.allSettled([
    fetchForecast({ latitude, longitude, forecastDays, signal, forceRefresh }),
    fetchAirQuality({ latitude, longitude, signal, forceRefresh }),
    location.elevation === null || location.elevation === undefined
      ? fetchElevation({ latitude, longitude, signal })
      : Promise.resolve({ elevation: location.elevation, meta: null }),
    isOpenWeatherConfigured()
      ? fetchOpenWeatherCurrent({ latitude, longitude, signal })
      : Promise.resolve({ available: false, data: null }),
  ]);

  if (forecastRes.status === 'rejected') {
    throw forecastRes.reason;
  }

  const elevation =
    elevationRes.status === 'fulfilled' && elevationRes.value?.elevation !== null
      ? elevationRes.value.elevation
      : forecastRes.value.data?.elevation ?? location.elevation ?? null;

  const normalizedForecast = normalizeForecast(forecastRes.value.data, {
    ...location,
    elevation,
  });

  const normalizedAirQuality =
    aqiRes.status === 'fulfilled' ? normalizeAirQuality(aqiRes.value.data) : null;

  return {
    weather: normalizedForecast,
    airQuality: normalizedAirQuality,
    airQualityError: aqiRes.status === 'rejected' ? aqiRes.reason?.message : null,
    openWeatherSupplement:
      openWeatherRes.status === 'fulfilled' && openWeatherRes.value?.available
        ? openWeatherRes.value.data
        : null,
    meta: {
      provider: 'Open-Meteo',
      fetchedAt: forecastRes.value.meta.fetchedAt,
      fromCache: forecastRes.value.meta.fromCache,
      isStale: forecastRes.value.meta.isStale,
      fallbackReason: forecastRes.value.meta.fallbackReason || null,
    },
  };
}
