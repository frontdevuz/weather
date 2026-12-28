import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchWithResilience } from '../../services/api/apiClient.js';
import { fetchForecast } from '../../services/api/openMeteo/forecastService.js';
import { searchLocations } from '../../services/api/openMeteo/geocodingService.js';
import { clearMemoryCache } from '../../services/api/requestCache.js';

describe('API Services, Caching, Deduplication & Resilience', () => {
  beforeEach(() => {
    clearMemoryCache();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('searches cities with URLSearchParams and disambiguates results', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      headers: new Headers(),
      json: async () => ({
        results: [
          {
            id: 1,
            name: 'Springfield',
            country: 'United States',
            country_code: 'US',
            admin1: 'Illinois',
            latitude: 39.78,
            longitude: -89.65,
            elevation: 182,
            timezone: 'America/Chicago',
          },
          {
            id: 2,
            name: 'Springfield',
            country: 'United States',
            country_code: 'US',
            admin1: 'Missouri',
            latitude: 37.21,
            longitude: -93.29,
            elevation: 396,
            timezone: 'America/Chicago',
          },
        ],
      }),
    });
    vi.stubGlobal('fetch', fetchMock);

    const res = await searchLocations('Springfield', { language: 'en' });
    expect(res.results).toHaveLength(2);
    expect(res.results[0].admin1).toBe('Illinois');
    expect(res.results[1].admin1).toBe('Missouri');
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toContain('geocoding-api.open-meteo.com/v1/search');
  });

  it('deduplicates concurrent identical requests and caches responses', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      headers: new Headers(),
      json: async () => ({
        latitude: 41.3,
        longitude: 69.24,
        current: { temperature_2m: 24, weather_code: 0 },
        hourly: { time: ['2026-06-01T12:00'] },
        daily: { time: ['2026-06-01'] },
      }),
    });
    vi.stubGlobal('fetch', fetchMock);

    const [a, b] = await Promise.all([
      fetchForecast({ latitude: 41.3, longitude: 69.24, forecastDays: 7 }),
      fetchForecast({ latitude: 41.3, longitude: 69.24, forecastDays: 7 }),
    ]);

    expect(a.data.current.temperature_2m).toBe(24);
    expect(b.data.current.temperature_2m).toBe(24);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    // Subsequent call reads from cache
    const c = await fetchForecast({ latitude: 41.3, longitude: 69.24, forecastDays: 7 });
    expect(c.meta.fromCache).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('retries transient 503 responses and surfaces non-retryable 400 errors', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: false,
        status: 503,
        headers: new Headers(),
        json: async () => ({ reason: 'Busy' }),
      })
      .mockResolvedValueOnce({
        ok: true,
        headers: new Headers(),
        json: async () => ({ ok: true }),
      });
    vi.stubGlobal('fetch', fetchMock);

    const res = await fetchWithResilience('https://example.test/api', { q: '1' }, { maxRetries: 1 });
    expect(res.data.ok).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(2);

    const badMock = vi.fn().mockResolvedValue({
      ok: false,
      status: 400,
      headers: new Headers(),
      json: async () => ({ reason: 'Invalid coordinate' }),
    });
    vi.stubGlobal('fetch', badMock);

    await expect(
      fetchWithResilience('https://example.test/bad', { q: '2' }, { maxRetries: 2 })
    ).rejects.toThrow('Invalid coordinate');
    expect(badMock).toHaveBeenCalledTimes(1);
  });
});
