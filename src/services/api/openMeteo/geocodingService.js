import { normalizeCoordinates, sanitizeSearchQuery } from '../../../utils/validation.js';
import { fetchWithResilience } from '../apiClient.js';
import { validateGeocodingResponse } from '../responseValidators.js';

const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const REVERSE_GEOCODE_URL =
  import.meta.env?.VITE_REVERSE_GEOCODE_URL || 'https://nominatim.openstreetmap.org/reverse';

function normalizeGeocodingResult(item) {
  return {
    id: String(item.id ?? `${item.latitude}_${item.longitude}`),
    name: item.name,
    country: item.country || '',
    countryCode: item.country_code || '',
    admin1: item.admin1 || '',
    admin2: item.admin2 || '',
    latitude: Number(item.latitude),
    longitude: Number(item.longitude),
    elevation: item.elevation ?? null,
    timezone: item.timezone || 'auto',
    population: item.population ?? null,
    featureCode: item.feature_code || '',
  };
}

export async function searchLocations(query, { language = 'en', count = 10, signal } = {}) {
  const clean = sanitizeSearchQuery(query);
  if (clean.length < 2) {
    return { results: [], meta: { fromCache: false, isStale: false, fetchedAt: null } };
  }

  // Open-Meteo geocoding supports en, de, fr, es, it, pt, ru, etc. Fallback uz -> en for API compatibility.
  const apiLang = language === 'ru' ? 'ru' : 'en';

  const response = await fetchWithResilience(
    GEOCODING_URL,
    {
      name: clean,
      count,
      language: apiLang,
      format: 'json',
    },
    {
      signal,
      cacheKey: `geocode:${clean.toLowerCase()}:${apiLang}:${count}`,
      ttlMs: 30 * 60 * 1000,
      validator: validateGeocodingResponse,
    }
  );

  return {
    results: response.data.map(normalizeGeocodingResult),
    meta: response.meta,
  };
}

/**
 * High-accuracy reverse geocoding using OpenStreetMap Nominatim (zoom=14 for city/district detail),
 * with a fast CORS-friendly BigDataCloud fallback if Nominatim is rate-limited or unreachable,
 * and a clean coordinate-formatted fallback if offline.
 */
export async function reverseGeocode({ latitude, longitude, language = 'en', signal } = {}) {
  const coords = normalizeCoordinates(latitude, longitude);
  const apiLang = ['en', 'uz', 'ru'].includes(language) ? language : 'en';

  try {
    const response = await fetchWithResilience(
      REVERSE_GEOCODE_URL,
      {
        lat: coords.latitude,
        lon: coords.longitude,
        format: 'jsonv2',
        'accept-language': apiLang,
        zoom: 14,
      },
      {
        signal,
        cacheKey: `reverse:${coords.latitude.toFixed(3)}:${coords.longitude.toFixed(3)}:${apiLang}`,
        ttlMs: 60 * 60 * 1000,
        maxRetries: 1,
        timeoutMs: 6500,
      }
    );

    const addr = response.data?.address || {};
    const district =
      addr.suburb ||
      addr.neighbourhood ||
      addr.city_district ||
      addr.district ||
      addr.quarter ||
      '';
    const cityName =
      addr.city ||
      addr.town ||
      addr.village ||
      addr.municipality ||
      addr.county ||
      addr.state ||
      response.data?.name ||
      '';

    const name = cityName || district || `${coords.latitude.toFixed(3)}, ${coords.longitude.toFixed(3)}`;
    const admin1Parts = [];
    if (district && district.toLowerCase() !== name.toLowerCase()) {
      admin1Parts.push(district);
    }
    const region = addr.state || addr.region || '';
    if (region && region.toLowerCase() !== name.toLowerCase()) {
      admin1Parts.push(region);
    }

    return {
      id: `geo-${coords.latitude.toFixed(3)}-${coords.longitude.toFixed(3)}`,
      name,
      country: addr.country || '',
      countryCode: (addr.country_code || '').toUpperCase(),
      admin1: admin1Parts.join(', '),
      latitude: coords.latitude,
      longitude: coords.longitude,
      timezone: 'auto',
      elevation: null,
      reverseSource: 'nominatim',
    };
  } catch {
    // Secondary zero-key worldwide reverse geocoding fallback (BigDataCloud)
    try {
      const bdc = await fetchWithResilience(
        'https://api.bigdatacloud.net/data/reverse-geocode-client',
        {
          latitude: coords.latitude,
          longitude: coords.longitude,
          localityLanguage: apiLang,
        },
        {
          signal,
          cacheKey: `reverse-bdc:${coords.latitude.toFixed(3)}:${coords.longitude.toFixed(3)}:${apiLang}`,
          ttlMs: 60 * 60 * 1000,
          maxRetries: 0,
          timeoutMs: 6000,
          allowStaleOnError: false,
        }
      );

      const d = bdc.data || {};
      const locality = d.locality || '';
      const city = d.city || d.principalSubdivision || locality;
      const name = city || `${coords.latitude.toFixed(3)}°, ${coords.longitude.toFixed(3)}°`;
      const adminParts = [];
      if (locality && locality.toLowerCase() !== name.toLowerCase()) {
        adminParts.push(locality);
      }
      if (d.principalSubdivision && d.principalSubdivision.toLowerCase() !== name.toLowerCase()) {
        adminParts.push(d.principalSubdivision);
      }

      return {
        id: `geo-${coords.latitude.toFixed(3)}-${coords.longitude.toFixed(3)}`,
        name,
        country: d.countryName || '',
        countryCode: (d.countryCode || '').toUpperCase(),
        admin1: adminParts.join(', '),
        latitude: coords.latitude,
        longitude: coords.longitude,
        timezone: 'auto',
        elevation: null,
        reverseSource: 'bigdatacloud',
      };
    } catch {
      return {
        id: `geo-${coords.latitude.toFixed(3)}-${coords.longitude.toFixed(3)}`,
        name: `${coords.latitude.toFixed(3)}°, ${coords.longitude.toFixed(3)}°`,
        country: '',
        countryCode: '',
        admin1: '',
        latitude: coords.latitude,
        longitude: coords.longitude,
        timezone: 'auto',
        elevation: null,
        reverseSource: 'coordinates-fallback',
      };
    }
  }
}
