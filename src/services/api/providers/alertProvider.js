import { fetchWithResilience } from '../apiClient.js';

const ALERTS_PROXY_URL = import.meta.env?.VITE_ALERTS_PROXY_URL || '';
const GDACS_EVENTS_URL = 'https://www.gdacs.org/gdacsapi/api/events/geteventlist/SEARCH';

function haversineKm(lat1, lon1, lat2, lon2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/**
 * Generates transparent client-side meteorological advisories based on live forecast data
 * and user-configured thresholds. Explicitly tagged as advisory (not a government alert).
 */
export function evaluateThresholdAdvisories(weather, thresholds = {}) {
  if (!weather) return [];

  const {
    highTempC = 36,
    lowTempC = -5,
    windSpeedKmh = 45,
    rainMm = 5,
    uvIndex = 8,
  } = thresholds;

  const advisories = [];
  const current = weather.current || {};
  const nextHours = (weather.hourly || []).slice(0, 12);

  const maxNextRain = Math.max(
    current.precipitation || 0,
    ...nextHours.map((h) => h.precipitation || 0)
  );
  const maxNextWind = Math.max(
    current.windSpeed || 0,
    current.windGusts || 0,
    ...nextHours.map((h) => Math.max(h.windSpeed || 0, h.windGusts || 0))
  );
  const maxNextUv = Math.max(current.uvIndex || 0, ...nextHours.map((h) => h.uvIndex || 0));
  const maxNextSnow = Math.max(current.snowfall || 0, ...nextHours.map((h) => h.snowfall || 0));

  if (current.temperature !== null && current.temperature >= highTempC) {
    advisories.push({
      id: 'advisory-heat',
      sourceType: 'threshold',
      provider: 'WEATHERLY Advisory Engine',
      severity: 'warning',
      category: 'heat',
      titleKey: 'alerts.advisories.highHeatTitle',
      descriptionKey: 'alerts.advisories.highHeatDesc',
      params: { value: Math.round(current.temperature), threshold: highTempC },
      issuedAt: weather.meta?.fetchedAt || new Date().toISOString(),
    });
  }

  if (current.temperature !== null && current.temperature <= lowTempC) {
    advisories.push({
      id: 'advisory-freeze',
      sourceType: 'threshold',
      provider: 'WEATHERLY Advisory Engine',
      severity: 'warning',
      category: 'cold',
      titleKey: 'alerts.advisories.lowTempTitle',
      descriptionKey: 'alerts.advisories.lowTempDesc',
      params: { value: Math.round(current.temperature), threshold: lowTempC },
      issuedAt: weather.meta?.fetchedAt || new Date().toISOString(),
    });
  }

  if (maxNextRain >= rainMm) {
    advisories.push({
      id: 'advisory-rain',
      sourceType: 'threshold',
      provider: 'WEATHERLY Advisory Engine',
      severity: maxNextRain >= 12 ? 'high' : 'moderate',
      category: 'rain',
      titleKey: 'alerts.advisories.rainTitle',
      descriptionKey: 'alerts.advisories.rainDesc',
      params: { value: Number(maxNextRain.toFixed(1)), threshold: rainMm },
      issuedAt: weather.meta?.fetchedAt || new Date().toISOString(),
    });
  }

  if (maxNextWind >= windSpeedKmh) {
    advisories.push({
      id: 'advisory-wind',
      sourceType: 'threshold',
      provider: 'WEATHERLY Advisory Engine',
      severity: maxNextWind >= 70 ? 'high' : 'moderate',
      category: 'wind',
      titleKey: 'alerts.advisories.windTitle',
      descriptionKey: 'alerts.advisories.windDesc',
      params: { value: Math.round(maxNextWind), threshold: windSpeedKmh },
      issuedAt: weather.meta?.fetchedAt || new Date().toISOString(),
    });
  }

  if (maxNextSnow >= 0.5) {
    advisories.push({
      id: 'advisory-snow',
      sourceType: 'threshold',
      provider: 'WEATHERLY Advisory Engine',
      severity: 'moderate',
      category: 'snow',
      titleKey: 'alerts.advisories.snowTitle',
      descriptionKey: 'alerts.advisories.snowDesc',
      params: { value: Number(maxNextSnow.toFixed(1)) },
      issuedAt: weather.meta?.fetchedAt || new Date().toISOString(),
    });
  }

  if (maxNextUv >= uvIndex) {
    advisories.push({
      id: 'advisory-uv',
      sourceType: 'threshold',
      provider: 'WEATHERLY Advisory Engine',
      severity: 'moderate',
      category: 'uv',
      titleKey: 'alerts.advisories.uvTitle',
      descriptionKey: 'alerts.advisories.uvDesc',
      params: { value: Number(maxNextUv.toFixed(1)), threshold: uvIndex },
      issuedAt: weather.meta?.fetchedAt || new Date().toISOString(),
    });
  }

  return advisories;
}

/**
 * Fetches official/public external weather & disaster alerts where available:
 * 1. Custom official alerts proxy if VITE_ALERTS_PROXY_URL is configured.
 * 2. GDACS global disaster feed (filtered within 600km of target coordinates).
 * Clearly reports coverage limitations so users never assume worldwide official alert parity.
 */
export async function fetchExternalAlerts({ latitude, longitude, countryCode = '', signal } = {}) {
  const results = [];
  const providerStatus = [];

  if (ALERTS_PROXY_URL) {
    try {
      const res = await fetchWithResilience(
        ALERTS_PROXY_URL,
        { lat: latitude, lon: longitude, country: countryCode },
        { signal, cacheKey: `alerts:proxy:${latitude}:${longitude}`, ttlMs: 5 * 60 * 1000, maxRetries: 1 }
      );
      const list = Array.isArray(res.data?.alerts) ? res.data.alerts : [];
      list.forEach((a, idx) => {
        results.push({
          id: a.id || `official-${idx}`,
          sourceType: 'official',
          provider: a.sender_name || a.provider || 'Official Meteorological Agency',
          region: a.region || countryCode || 'Regional',
          severity: (a.severity || 'moderate').toLowerCase(),
          title: a.event || a.title || 'Weather Warning',
          description: a.description || '',
          issuedAt: a.start || a.issuedAt || null,
          expiresAt: a.end || a.expiresAt || null,
        });
      });
      providerStatus.push({ name: 'Regional Alerts Proxy', status: 'connected' });
    } catch (err) {
      providerStatus.push({ name: 'Regional Alerts Proxy', status: 'unavailable', reason: err.message });
    }
  } else {
    providerStatus.push({
      name: 'National Warning Proxy',
      status: 'unconfigured',
      reason: 'Set VITE_ALERTS_PROXY_URL for national meteorological agency CAP feeds.',
    });
  }

  // GDACS public global disaster alerts (earthquakes, cyclones, floods, extreme events)
  try {
    const res = await fetchWithResilience(
      GDACS_EVENTS_URL,
      { alertlevel: 'Green;Orange;Red', pagesize: 20 },
      {
        signal,
        cacheKey: 'alerts:gdacs:global',
        ttlMs: 30 * 60 * 1000,
        maxRetries: 0,
        timeoutMs: 7000,
      }
    );
    const features = Array.isArray(res.data?.features) ? res.data.features : [];
    const nearby = features.filter((f) => {
      const coords = f?.geometry?.coordinates;
      if (!Array.isArray(coords) || coords.length < 2) return false;
      const dist = haversineKm(latitude, longitude, Number(coords[1]), Number(coords[0]));
      return dist <= 750;
    });

    nearby.forEach((f) => {
      const props = f.properties || {};
      results.push({
        id: `gdacs-${props.eventid || Math.random()}`,
        sourceType: 'gdacs',
        provider: 'GDACS (Global Disaster Alert and Coordination System)',
        region: props.country || 'Regional',
        severity: String(props.alertlevel || 'Green').toLowerCase(),
        title: props.name || props.htmldescription || 'GDACS Event',
        description: props.description || props.eventtype || '',
        issuedAt: props.fromdate || null,
        expiresAt: props.todate || null,
        link: props.url?.report || null,
      });
    });

    providerStatus.push({ name: 'GDACS Global Feed', status: 'connected' });
  } catch (err) {
    providerStatus.push({
      name: 'GDACS Global Feed',
      status: 'unavailable',
      reason: err?.message || 'Feed unreachable or blocked by CORS.',
    });
  }

  return {
    alerts: results,
    providerStatus,
  };
}
