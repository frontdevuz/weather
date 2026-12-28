/**
 * WMO Weather Interpretation Codes (WW) used by Open-Meteo.
 * Maps numeric codes to normalized condition keys, 3D scene keys,
 * day/night aware labels, and severity hints.
 */
export const WEATHER_SCENES = {
  SUNNY: 'sunny',
  PARTLY_CLOUDY: 'partly-cloudy',
  CLOUDY: 'cloudy',
  FOGGY: 'foggy',
  RAINY: 'rainy',
  HEAVY_RAIN: 'heavy-rain',
  SNOWY: 'snowy',
  THUNDERSTORM: 'thunderstorm',
  WINDY: 'windy',
  NIGHT: 'night',
  SUNRISE_SUNSET: 'sunrise-sunset',
};

export const WMO_CODES = {
  0: { key: 'clearSky', scene: WEATHER_SCENES.SUNNY, icon: 'sun', precipType: 'none', intensity: 0 },
  1: { key: 'mainlyClear', scene: WEATHER_SCENES.SUNNY, icon: 'sun-cloud', precipType: 'none', intensity: 0.1 },
  2: { key: 'partlyCloudy', scene: WEATHER_SCENES.PARTLY_CLOUDY, icon: 'cloud-sun', precipType: 'none', intensity: 0.3 },
  3: { key: 'overcast', scene: WEATHER_SCENES.CLOUDY, icon: 'cloud', precipType: 'none', intensity: 0.5 },
  45: { key: 'fog', scene: WEATHER_SCENES.FOGGY, icon: 'cloud-fog', precipType: 'none', intensity: 0.6 },
  48: { key: 'depositingRimeFog', scene: WEATHER_SCENES.FOGGY, icon: 'cloud-fog', precipType: 'none', intensity: 0.7 },
  51: { key: 'lightDrizzle', scene: WEATHER_SCENES.RAINY, icon: 'cloud-drizzle', precipType: 'rain', intensity: 0.3 },
  53: { key: 'moderateDrizzle', scene: WEATHER_SCENES.RAINY, icon: 'cloud-drizzle', precipType: 'rain', intensity: 0.45 },
  55: { key: 'denseDrizzle', scene: WEATHER_SCENES.RAINY, icon: 'cloud-rain', precipType: 'rain', intensity: 0.6 },
  56: { key: 'lightFreezingDrizzle', scene: WEATHER_SCENES.RAINY, icon: 'cloud-hail', precipType: 'sleet', intensity: 0.5 },
  57: { key: 'denseFreezingDrizzle', scene: WEATHER_SCENES.HEAVY_RAIN, icon: 'cloud-hail', precipType: 'sleet', intensity: 0.7 },
  61: { key: 'slightRain', scene: WEATHER_SCENES.RAINY, icon: 'cloud-rain', precipType: 'rain', intensity: 0.45 },
  63: { key: 'moderateRain', scene: WEATHER_SCENES.RAINY, icon: 'cloud-rain', precipType: 'rain', intensity: 0.65 },
  65: { key: 'heavyRain', scene: WEATHER_SCENES.HEAVY_RAIN, icon: 'cloud-rain-wind', precipType: 'rain', intensity: 0.9 },
  66: { key: 'lightFreezingRain', scene: WEATHER_SCENES.RAINY, icon: 'cloud-hail', precipType: 'sleet', intensity: 0.6 },
  67: { key: 'heavyFreezingRain', scene: WEATHER_SCENES.HEAVY_RAIN, icon: 'cloud-hail', precipType: 'sleet', intensity: 0.85 },
  71: { key: 'slightSnow', scene: WEATHER_SCENES.SNOWY, icon: 'snowflake', precipType: 'snow', intensity: 0.4 },
  73: { key: 'moderateSnow', scene: WEATHER_SCENES.SNOWY, icon: 'snowflake', precipType: 'snow', intensity: 0.65 },
  75: { key: 'heavySnow', scene: WEATHER_SCENES.SNOWY, icon: 'snowflake', precipType: 'snow', intensity: 0.95 },
  77: { key: 'snowGrains', scene: WEATHER_SCENES.SNOWY, icon: 'snowflake', precipType: 'snow', intensity: 0.5 },
  80: { key: 'slightRainShowers', scene: WEATHER_SCENES.RAINY, icon: 'cloud-rain', precipType: 'rain', intensity: 0.5 },
  81: { key: 'moderateRainShowers', scene: WEATHER_SCENES.RAINY, icon: 'cloud-rain', precipType: 'rain', intensity: 0.7 },
  82: { key: 'violentRainShowers', scene: WEATHER_SCENES.HEAVY_RAIN, icon: 'cloud-rain-wind', precipType: 'rain', intensity: 1.0 },
  85: { key: 'slightSnowShowers', scene: WEATHER_SCENES.SNOWY, icon: 'snowflake', precipType: 'snow', intensity: 0.55 },
  86: { key: 'heavySnowShowers', scene: WEATHER_SCENES.SNOWY, icon: 'snowflake', precipType: 'snow', intensity: 0.9 },
  95: { key: 'thunderstorm', scene: WEATHER_SCENES.THUNDERSTORM, icon: 'cloud-lightning', precipType: 'rain', intensity: 0.9 },
  96: { key: 'thunderstormSlightHail', scene: WEATHER_SCENES.THUNDERSTORM, icon: 'cloud-lightning', precipType: 'hail', intensity: 0.95 },
  99: { key: 'thunderstormHeavyHail', scene: WEATHER_SCENES.THUNDERSTORM, icon: 'cloud-lightning', precipType: 'hail', intensity: 1.0 },
};

export function mapWeatherCode(code) {
  const numeric = Number(code);
  return (
    WMO_CODES[numeric] || {
      key: 'unknown',
      scene: WEATHER_SCENES.PARTLY_CLOUDY,
      icon: 'cloud',
      precipType: 'none',
      intensity: 0.2,
    }
  );
}

/**
 * Determine the optimal 3D scene from normalized weather parameters.
 * Respects twilight/sunrise/sunset windows, strong wind, and day/night.
 */
export function resolveWeatherScene({
  weatherCode = 0,
  isDay = true,
  windSpeedKmh = 0,
  precipitationMm = 0,
  sunriseIso = null,
  sunsetIso = null,
  nowIso = null,
  cloudCover = 0,
}) {
  const mapped = mapWeatherCode(weatherCode);

  // Severe / precipitation conditions take top precedence
  if (mapped.scene === WEATHER_SCENES.THUNDERSTORM) return WEATHER_SCENES.THUNDERSTORM;
  if (mapped.scene === WEATHER_SCENES.SNOWY) return WEATHER_SCENES.SNOWY;
  if (mapped.scene === WEATHER_SCENES.HEAVY_RAIN || precipitationMm >= 6) return WEATHER_SCENES.HEAVY_RAIN;
  if (mapped.scene === WEATHER_SCENES.RAINY || precipitationMm >= 0.4) return WEATHER_SCENES.RAINY;
  if (mapped.scene === WEATHER_SCENES.FOGGY) return WEATHER_SCENES.FOGGY;

  // Strong wind override when dry
  if (windSpeedKmh >= 38) return WEATHER_SCENES.WINDY;

  // Check sunrise / sunset golden hour window (+/- 35 minutes around sunrise or sunset)
  if (sunriseIso && sunsetIso) {
    const nowMs = nowIso ? Date.parse(nowIso) : Date.now();
    const srMs = Date.parse(sunriseIso);
    const ssMs = Date.parse(sunsetIso);
    const windowMs = 35 * 60 * 1000;
    if (
      (Number.isFinite(srMs) && Math.abs(nowMs - srMs) <= windowMs) ||
      (Number.isFinite(ssMs) && Math.abs(nowMs - ssMs) <= windowMs)
    ) {
      return WEATHER_SCENES.SUNRISE_SUNSET;
    }
  }

  if (!isDay) {
    return WEATHER_SCENES.NIGHT;
  }

  if (cloudCover >= 80 || mapped.scene === WEATHER_SCENES.CLOUDY) return WEATHER_SCENES.CLOUDY;
  if (cloudCover >= 30 || mapped.scene === WEATHER_SCENES.PARTLY_CLOUDY) return WEATHER_SCENES.PARTLY_CLOUDY;
  return WEATHER_SCENES.SUNNY;
}
