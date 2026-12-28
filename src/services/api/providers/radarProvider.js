/**
 * Weather Map & Radar Layer Provider.
 * Open-Meteo is NOT a weather radar tile service.
 * Only licensed/configured tile providers are activated for raster overlays.
 */

const RADAR_TILE_URL = import.meta.env?.VITE_RADAR_TILE_URL || '';
const RADAR_ATTRIBUTION = import.meta.env?.VITE_RADAR_ATTRIBUTION || 'Licensed Radar Provider';
const OWM_KEY = import.meta.env?.VITE_OPENWEATHER_API_KEY || '';
const OWM_ENABLED = import.meta.env?.VITE_OPENWEATHER_ENABLED === 'true';

const OWM_LAYER_MAP = {
  temperature: 'temp_new',
  precipitation: 'precipitation_new',
  clouds: 'clouds_new',
  wind: 'wind_new',
  pressure: 'pressure_new',
  snow: null,
};

export function getWeatherMapLayerConfig(layerId) {
  if (layerId === 'radar') {
    if (RADAR_TILE_URL) {
      return {
        id: 'radar',
        available: true,
        tileUrl: RADAR_TILE_URL,
        attribution: RADAR_ATTRIBUTION,
        mode: 'raster-overlay',
      };
    }
    return {
      id: 'radar',
      available: false,
      tileUrl: null,
      attribution: null,
      reasonKey: 'map.radarUnconfigured',
    };
  }

  // OpenWeatherMap Weather Map 1.0 tile layer if explicitly enabled & keyed
  if (OWM_ENABLED && OWM_KEY && OWM_LAYER_MAP[layerId]) {
    return {
      id: layerId,
      available: true,
      tileUrl: `https://tile.openweathermap.org/map/${OWM_LAYER_MAP[layerId]}/{z}/{x}/{y}.png?appid=${OWM_KEY}`,
      attribution: 'Weather tiles © OpenWeatherMap',
      mode: 'raster-overlay',
    };
  }

  // Live Open-Meteo vector station markers are always available for temperature, wind, precipitation, clouds, pressure, snow
  return {
    id: layerId,
    available: true,
    tileUrl: null,
    mode: 'live-station-markers',
    attribution: 'Point weather telemetry © Open-Meteo',
    rasterNoteKey: 'map.rasterRequiresTileProvider',
  };
}
