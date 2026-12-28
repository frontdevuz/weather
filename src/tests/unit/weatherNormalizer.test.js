import { describe, expect, it } from 'vitest';
import { mapWeatherCode, resolveWeatherScene, WEATHER_SCENES } from '../../constants/weatherCodes.js';
import {
  classifyEuAqi,
  classifyUsAqi,
  normalizeAirQuality,
  normalizeFloodData,
  normalizeForecast,
  normalizeMarineData,
} from '../../services/weatherNormalizer.js';

describe('Weather code mapping and scene resolution', () => {
  it('maps WMO codes accurately', () => {
    expect(mapWeatherCode(0).key).toBe('clearSky');
    expect(mapWeatherCode(65).scene).toBe(WEATHER_SCENES.HEAVY_RAIN);
    expect(mapWeatherCode(95).scene).toBe(WEATHER_SCENES.THUNDERSTORM);
    expect(mapWeatherCode(75).precipType).toBe('snow');
  });

  it('resolves night, sunrise/sunset, windy, and severe scenes', () => {
    expect(resolveWeatherScene({ weatherCode: 0, isDay: false })).toBe(WEATHER_SCENES.NIGHT);
    expect(resolveWeatherScene({ weatherCode: 0, isDay: true, windSpeedKmh: 45 })).toBe(
      WEATHER_SCENES.WINDY
    );
    expect(
      resolveWeatherScene({
        weatherCode: 0,
        isDay: true,
        sunriseIso: '2026-06-01T05:00:00Z',
        sunsetIso: '2026-06-01T19:30:00Z',
        nowIso: '2026-06-01T19:20:00Z',
      })
    ).toBe(WEATHER_SCENES.SUNRISE_SUNSET);
    expect(resolveWeatherScene({ weatherCode: 95, isDay: true })).toBe(WEATHER_SCENES.THUNDERSTORM);
  });

  it('normalizes Open-Meteo forecast payload into unified shape', () => {
    const raw = {
      latitude: 41.3,
      longitude: 69.24,
      timezone: 'Asia/Tashkent',
      elevation: 455,
      current: {
        time: '2026-06-01T12:00',
        temperature_2m: 29.4,
        apparent_temperature: 28.2,
        relative_humidity_2m: 34,
        is_day: 1,
        precipitation: 0,
        weather_code: 0,
        cloud_cover: 5,
        pressure_msl: 1012,
        surface_pressure: 960,
        wind_speed_10m: 14,
        wind_direction_10m: 220,
        wind_gusts_10m: 24,
      },
      hourly: {
        time: ['2026-06-01T12:00', '2026-06-01T13:00'],
        temperature_2m: [29.4, 30.1],
        apparent_temperature: [28.2, 29.0],
        relative_humidity_2m: [34, 31],
        dew_point_2m: [11.5, 11.2],
        precipitation_probability: [0, 5],
        precipitation: [0, 0],
        weather_code: [0, 1],
        visibility: [24000, 24000],
        wind_speed_10m: [14, 16],
        uv_index: [7.8, 8.2],
        is_day: [1, 1],
      },
      daily: {
        time: ['2026-06-01'],
        weather_code: [0],
        temperature_2m_max: [32.1],
        temperature_2m_min: [18.4],
        sunrise: ['2026-06-01T04:55'],
        sunset: ['2026-06-01T19:45'],
        daylight_duration: [53400],
        uv_index_max: [8.4],
        precipitation_sum: [0],
        precipitation_probability_max: [5],
        wind_speed_10m_max: [20],
      },
    };

    const normalized = normalizeForecast(raw, { id: 'tashkent', name: 'Tashkent' });
    expect(normalized.current.temperature).toBe(29.4);
    expect(normalized.current.uvIndex).toBe(7.8);
    expect(normalized.current.visibility).toBe(24000);
    expect(normalized.current.scene).toBe(WEATHER_SCENES.SUNNY);
    expect(normalized.hourly).toHaveLength(2);
    expect(normalized.daily).toHaveLength(1);
  });

  it('distinguishes US AQI and European AQI classifications', () => {
    expect(classifyUsAqi(35).levelKey).toBe('good');
    expect(classifyUsAqi(125).levelKey).toBe('sensitive');
    expect(classifyEuAqi(35).levelKey).toBe('fair');
    expect(classifyEuAqi(90).levelKey).toBe('veryPoor');

    const aqi = normalizeAirQuality({
      timezone: 'UTC',
      current: { time: '2026-06-01T12:00', us_aqi: 42, european_aqi: 25, pm2_5: 9.2 },
      hourly: { time: ['2026-06-01T12:00'], us_aqi: [42], european_aqi: [25] },
    });
    expect(aqi.usAqi).toBe(42);
    expect(aqi.euAqi).toBe(25);
    expect(aqi.pollutants.pm25).toBe(9.2);
  });

  it('marks marine data unavailable for inland coordinates', () => {
    expect(normalizeMarineData({ current: { wave_height: null }, hourly: { wave_height: [null] } }).available).toBe(
      false
    );
    expect(
      normalizeMarineData({ current: { wave_height: 1.4, sea_surface_temperature: 21.5 }, hourly: {}, daily: {} })
        .available
    ).toBe(true);
  });

  it('normalizes flood discharge series', () => {
    const flood = normalizeFloodData({
      daily: {
        time: ['2026-06-01'],
        river_discharge: [142.5],
        river_discharge_mean: [130],
        river_discharge_max: [165],
        river_discharge_min: [110],
      },
    });
    expect(flood.available).toBe(true);
    expect(flood.series[0].discharge).toBe(142.5);
  });
});
