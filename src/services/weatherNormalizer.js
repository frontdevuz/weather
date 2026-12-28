import { mapWeatherCode, resolveWeatherScene } from '../constants/weatherCodes.js';

/**
 * Finds the hourly index closest to the current timestamp reported by Open-Meteo.
 */
function findCurrentHourIndex(hourlyTimes = [], currentTimeIso) {
  if (!Array.isArray(hourlyTimes) || hourlyTimes.length === 0) return 0;
  if (!currentTimeIso) return 0;
  const targetPrefix = currentTimeIso.slice(0, 13); // YYYY-MM-DDTHH
  const exactIdx = hourlyTimes.findIndex((t) => t.startsWith(targetPrefix));
  if (exactIdx !== -1) return exactIdx;

  const targetMs = Date.parse(currentTimeIso);
  let bestIdx = 0;
  let bestDiff = Infinity;
  hourlyTimes.forEach((t, idx) => {
    const diff = Math.abs(Date.parse(t) - targetMs);
    if (diff < bestDiff) {
      bestDiff = diff;
      bestIdx = idx;
    }
  });
  return bestIdx;
}

export function normalizeForecast(raw, locationMeta = {}) {
  const current = raw.current || {};
  const hourly = raw.hourly || {};
  const daily = raw.daily || {};

  const hourlyTimes = hourly.time || [];
  const currentHourIdx = findCurrentHourIndex(hourlyTimes, current.time);

  const weatherCode = current.weather_code ?? 0;
  const mappedCode = mapWeatherCode(weatherCode);

  const sunriseToday = daily.sunrise?.[0] || null;
  const sunsetToday = daily.sunset?.[0] || null;
  const isDay = current.is_day !== undefined ? Boolean(current.is_day) : true;

  const uvIndex = hourly.uv_index?.[currentHourIdx] ?? daily.uv_index_max?.[0] ?? null;
  const visibility = hourly.visibility?.[currentHourIdx] ?? null;
  const dewPoint = hourly.dew_point_2m?.[currentHourIdx] ?? null;
  const precipitationProbability = hourly.precipitation_probability?.[currentHourIdx] ?? null;

  const normalizedCurrent = {
    time: current.time || null,
    temperature: current.temperature_2m ?? null,
    apparentTemperature: current.apparent_temperature ?? null,
    humidity: current.relative_humidity_2m ?? null,
    dewPoint,
    pressure: current.pressure_msl ?? null,
    surfacePressure: current.surface_pressure ?? null,
    cloudCover: current.cloud_cover ?? null,
    visibility,
    precipitation: current.precipitation ?? 0,
    rain: current.rain ?? 0,
    showers: current.showers ?? 0,
    snowfall: current.snowfall ?? 0,
    precipitationProbability,
    weatherCode,
    conditionKey: mappedCode.key,
    icon: mappedCode.icon,
    windSpeed: current.wind_speed_10m ?? 0,
    windDirection: current.wind_direction_10m ?? null,
    windGusts: current.wind_gusts_10m ?? null,
    uvIndex,
    isDay,
    sunrise: sunriseToday,
    sunset: sunsetToday,
    daylightDuration: daily.daylight_duration?.[0] ?? null,
    tempMaxToday: daily.temperature_2m_max?.[0] ?? null,
    tempMinToday: daily.temperature_2m_min?.[0] ?? null,
    scene: resolveWeatherScene({
      weatherCode,
      isDay,
      windSpeedKmh: current.wind_speed_10m ?? 0,
      precipitationMm: current.precipitation ?? 0,
      sunriseIso: sunriseToday,
      sunsetIso: sunsetToday,
      nowIso: current.time,
      cloudCover: current.cloud_cover ?? 0,
    }),
  };

  const normalizedHourly = hourlyTimes.map((time, idx) => {
    const code = hourly.weather_code?.[idx] ?? 0;
    const mapped = mapWeatherCode(code);
    return {
      time,
      temperature: hourly.temperature_2m?.[idx] ?? null,
      apparentTemperature: hourly.apparent_temperature?.[idx] ?? null,
      humidity: hourly.relative_humidity_2m?.[idx] ?? null,
      dewPoint: hourly.dew_point_2m?.[idx] ?? null,
      precipitationProbability: hourly.precipitation_probability?.[idx] ?? null,
      precipitation: hourly.precipitation?.[idx] ?? 0,
      rain: hourly.rain?.[idx] ?? 0,
      showers: hourly.showers?.[idx] ?? 0,
      snowfall: hourly.snowfall?.[idx] ?? 0,
      weatherCode: code,
      conditionKey: mapped.key,
      icon: mapped.icon,
      pressure: hourly.pressure_msl?.[idx] ?? null,
      surfacePressure: hourly.surface_pressure?.[idx] ?? null,
      cloudCover: hourly.cloud_cover?.[idx] ?? null,
      visibility: hourly.visibility?.[idx] ?? null,
      windSpeed: hourly.wind_speed_10m?.[idx] ?? null,
      windDirection: hourly.wind_direction_10m?.[idx] ?? null,
      windGusts: hourly.wind_gusts_10m?.[idx] ?? null,
      uvIndex: hourly.uv_index?.[idx] ?? null,
      isDay: hourly.is_day?.[idx] !== undefined ? Boolean(hourly.is_day[idx]) : true,
    };
  });

  // Slice next 24h starting from currentHourIdx
  const next24Hours = normalizedHourly.slice(currentHourIdx, currentHourIdx + 24);

  const dailyTimes = daily.time || [];
  const normalizedDaily = dailyTimes.map((date, idx) => {
    const code = daily.weather_code?.[idx] ?? 0;
    const mapped = mapWeatherCode(code);
    return {
      date,
      weatherCode: code,
      conditionKey: mapped.key,
      icon: mapped.icon,
      tempMax: daily.temperature_2m_max?.[idx] ?? null,
      tempMin: daily.temperature_2m_min?.[idx] ?? null,
      apparentTempMax: daily.apparent_temperature_max?.[idx] ?? null,
      apparentTempMin: daily.apparent_temperature_min?.[idx] ?? null,
      sunrise: daily.sunrise?.[idx] ?? null,
      sunset: daily.sunset?.[idx] ?? null,
      daylightDuration: daily.daylight_duration?.[idx] ?? null,
      uvIndexMax: daily.uv_index_max?.[idx] ?? null,
      precipitationSum: daily.precipitation_sum?.[idx] ?? 0,
      rainSum: daily.rain_sum?.[idx] ?? 0,
      showersSum: daily.showers_sum?.[idx] ?? 0,
      snowfallSum: daily.snowfall_sum?.[idx] ?? 0,
      precipitationProbabilityMax: daily.precipitation_probability_max?.[idx] ?? null,
      windSpeedMax: daily.wind_speed_10m_max?.[idx] ?? null,
      windGustsMax: daily.wind_gusts_10m_max?.[idx] ?? null,
      windDirectionDominant: daily.wind_direction_10m_dominant?.[idx] ?? null,
    };
  });

  return {
    location: {
      ...locationMeta,
      latitude: raw.latitude ?? locationMeta.latitude,
      longitude: raw.longitude ?? locationMeta.longitude,
      timezone: raw.timezone || locationMeta.timezone || 'UTC',
      timezoneAbbreviation: raw.timezone_abbreviation || '',
      utcOffsetSeconds: raw.utc_offset_seconds ?? 0,
      elevation: locationMeta.elevation ?? raw.elevation ?? null,
    },
    current: normalizedCurrent,
    hourly: next24Hours.length > 0 ? next24Hours : normalizedHourly.slice(0, 24),
    hourlyFull: normalizedHourly,
    daily: normalizedDaily,
  };
}

export function classifyUsAqi(aqi) {
  if (aqi === null || aqi === undefined) return { levelKey: 'unknown', color: '#94a3b8' };
  if (aqi <= 50) return { levelKey: 'good', color: '#22c55e' };
  if (aqi <= 100) return { levelKey: 'moderate', color: '#eab308' };
  if (aqi <= 150) return { levelKey: 'sensitive', color: '#f97316' };
  if (aqi <= 200) return { levelKey: 'unhealthy', color: '#ef4444' };
  if (aqi <= 300) return { levelKey: 'veryUnhealthy', color: '#a855f7' };
  return { levelKey: 'hazardous', color: '#991b1b' };
}

export function classifyEuAqi(aqi) {
  if (aqi === null || aqi === undefined) return { levelKey: 'unknown', color: '#94a3b8' };
  if (aqi <= 20) return { levelKey: 'good', color: '#22c55e' };
  if (aqi <= 40) return { levelKey: 'fair', color: '#84cc16' };
  if (aqi <= 60) return { levelKey: 'moderate', color: '#eab308' };
  if (aqi <= 80) return { levelKey: 'poor', color: '#f97316' };
  if (aqi <= 100) return { levelKey: 'veryPoor', color: '#ef4444' };
  return { levelKey: 'extremelyPoor', color: '#991b1b' };
}

export function normalizeAirQuality(raw) {
  if (!raw) return null;
  const current = raw.current || {};
  const hourly = raw.hourly || {};
  const times = hourly.time || [];
  const idx = findCurrentHourIndex(times, current.time);

  const usAqi = current.us_aqi ?? hourly.us_aqi?.[idx] ?? null;
  const euAqi = current.european_aqi ?? hourly.european_aqi?.[idx] ?? null;

  const hourlySeries = times.slice(idx, idx + 24).map((t, offset) => {
    const i = idx + offset;
    return {
      time: t,
      usAqi: hourly.us_aqi?.[i] ?? null,
      euAqi: hourly.european_aqi?.[i] ?? null,
      pm25: hourly.pm2_5?.[i] ?? null,
      pm10: hourly.pm10?.[i] ?? null,
      ozone: hourly.ozone?.[i] ?? null,
      no2: hourly.nitrogen_dioxide?.[i] ?? null,
    };
  });

  const pollen = {
    alder: hourly.alder_pollen?.[idx] ?? null,
    birch: hourly.birch_pollen?.[idx] ?? null,
    grass: hourly.grass_pollen?.[idx] ?? null,
    mugwort: hourly.mugwort_pollen?.[idx] ?? null,
    olive: hourly.olive_pollen?.[idx] ?? null,
    ragweed: hourly.ragweed_pollen?.[idx] ?? null,
  };

  return {
    time: current.time || times[idx] || null,
    timezone: raw.timezone || 'UTC',
    usAqi,
    usClassification: classifyUsAqi(usAqi),
    euAqi,
    euClassification: classifyEuAqi(euAqi),
    pollutants: {
      pm25: current.pm2_5 ?? hourly.pm2_5?.[idx] ?? null,
      pm10: current.pm10 ?? hourly.pm10?.[idx] ?? null,
      co: current.carbon_monoxide ?? hourly.carbon_monoxide?.[idx] ?? null,
      no2: current.nitrogen_dioxide ?? hourly.nitrogen_dioxide?.[idx] ?? null,
      so2: current.sulphur_dioxide ?? hourly.sulphur_dioxide?.[idx] ?? null,
      ozone: current.ozone ?? hourly.ozone?.[idx] ?? null,
      dust: current.dust ?? hourly.dust?.[idx] ?? null,
      aod: current.aerosol_optical_depth ?? hourly.aerosol_optical_depth?.[idx] ?? null,
    },
    pollen,
    hourly: hourlySeries,
    source: 'Open-Meteo CAMS Air Quality',
  };
}

export function normalizeMarineData(raw) {
  if (!raw) return { available: false };
  const current = raw.current || {};
  const hourly = raw.hourly || {};
  const daily = raw.daily || {};

  const hasWaves =
    (current.wave_height !== null && current.wave_height !== undefined) ||
    (Array.isArray(hourly.wave_height) && hourly.wave_height.some((v) => v !== null && v !== undefined));

  if (!hasWaves) {
    return {
      available: false,
      reason: 'inland',
    };
  }

  return {
    available: true,
    timezone: raw.timezone || 'UTC',
    current: {
      time: current.time || null,
      waveHeight: current.wave_height ?? null,
      waveDirection: current.wave_direction ?? null,
      wavePeriod: current.wave_period ?? null,
      seaSurfaceTemperature: current.sea_surface_temperature ?? null,
    },
    hourly: (hourly.time || []).slice(0, 24).map((time, idx) => ({
      time,
      waveHeight: hourly.wave_height?.[idx] ?? null,
      waveDirection: hourly.wave_direction?.[idx] ?? null,
      wavePeriod: hourly.wave_period?.[idx] ?? null,
      seaSurfaceTemperature: hourly.sea_surface_temperature?.[idx] ?? null,
    })),
    daily: (daily.time || []).map((date, idx) => ({
      date,
      waveHeightMax: daily.wave_height_max?.[idx] ?? null,
      waveDirectionDominant: daily.wave_direction_dominant?.[idx] ?? null,
      wavePeriodMax: daily.wave_period_max?.[idx] ?? null,
    })),
    source: 'Open-Meteo Marine Weather API',
  };
}

export function normalizeFloodData(raw) {
  if (!raw || !raw.daily || !Array.isArray(raw.daily.time)) {
    return { available: false, series: [] };
  }
  const daily = raw.daily;
  const series = daily.time.map((date, idx) => ({
    date,
    discharge: daily.river_discharge?.[idx] ?? null,
    dischargeMean: daily.river_discharge_mean?.[idx] ?? null,
    dischargeMax: daily.river_discharge_max?.[idx] ?? null,
    dischargeMin: daily.river_discharge_min?.[idx] ?? null,
  }));

  const hasValues = series.some((item) => item.discharge !== null || item.dischargeMean !== null);

  return {
    available: hasValues,
    series,
    source: 'Open-Meteo GloFAS Flood API',
  };
}
