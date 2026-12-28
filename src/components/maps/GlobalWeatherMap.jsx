import 'maplibre-gl/dist/maplibre-gl.css';
import { Layers } from 'lucide-react';
import { Map as MapLibreMap, Marker, NavigationControl } from 'maplibre-gl';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import styled from 'styled-components';
import { usePreferences } from '../../context/PreferencesContext.jsx';
import { getWeatherMapLayerConfig } from '../../services/api/providers/radarProvider.js';
import {
  formatPrecipitation,
  formatPressure,
  formatTemperature,
  formatWindSpeed,
} from '../../utils/units.js';
import { Badge, GlassCard, PillButton, SectionHeader, SectionTitle } from '../common/GlassCard.jsx';

const MapFrame = styled.div`
  position: relative;
  width: 100%;
  height: clamp(260px, 46vh, 460px);
  border-radius: var(--radius-lg);
  overflow: hidden;
  border: 1px solid ${({ theme }) => theme.colors.border};
`;

const LayerBar = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
  margin-bottom: 0.85rem;

  @media (max-width: 640px) {
    flex-wrap: nowrap;
    overflow-x: auto;
    padding-bottom: 0.3rem;
    scrollbar-width: none;
    -webkit-overflow-scrolling: touch;

    &::-webkit-scrollbar {
      display: none;
    }

    button {
      flex-shrink: 0;
      white-space: nowrap;
    }
  }
`;

const NoticeBar = styled.div`
  margin-bottom: 0.85rem;
  padding: 0.6rem 0.85rem;
  border-radius: var(--radius-sm);
  background: rgba(56, 189, 248, 0.12);
  border: 1px solid rgba(56, 189, 248, 0.3);
  font-size: 0.82rem;
`;

const MAP_LAYERS = ['temperature', 'wind', 'precipitation', 'clouds', 'pressure', 'snow', 'radar'];

function formatMetricForLayer(layerId, weatherData, units) {
  if (!weatherData?.current) return '—';
  const c = weatherData.current;
  switch (layerId) {
    case 'wind':
      return formatWindSpeed(c.windSpeed, units.wind);
    case 'precipitation':
      return formatPrecipitation(c.precipitation, units.precipitation);
    case 'clouds':
      return `${c.cloudCover ?? 0}%`;
    case 'pressure':
      return formatPressure(c.pressure, units.pressure);
    case 'snow':
      return `${(c.snowfall ?? 0).toFixed(1)} cm`;
    case 'temperature':
    default:
      return formatTemperature(c.temperature, units.temperature);
  }
}

export function GlobalWeatherMap({
  selectedLocation,
  cities = [],
  cityWeatherMap = {},
  onSelectCity,
  onSelectCoordinates,
}) {
  const { t } = useTranslation();
  const { prefs } = usePreferences();
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersRef = useRef([]);
  const onSelectCoordsRef = useRef(onSelectCoordinates);
  onSelectCoordsRef.current = onSelectCoordinates;
  const [activeLayer, setActiveLayer] = useState('temperature');
  const [mapError, setMapError] = useState(null);

  const layerConfig = useMemo(() => getWeatherMapLayerConfig(activeLayer), [activeLayer]);

  useEffect(() => {
    if (!mapContainerRef.current) return undefined;

    try {
      const osmStyle = import.meta.env?.VITE_MAP_STYLE_URL || {
        version: 8,
        sources: {
          osm: {
            type: 'raster',
            tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
            tileSize: 256,
            attribution: '© OpenStreetMap contributors',
          },
        },
        layers: [
          {
            id: 'osm-tiles',
            type: 'raster',
            source: 'osm',
          },
        ],
      };

      const map = new MapLibreMap({
        container: mapContainerRef.current,
        style: osmStyle,
        center: [selectedLocation.longitude, selectedLocation.latitude],
        zoom: 3.4,
        attributionControl: true,
      });

      map.addControl(new NavigationControl({ showCompass: true }), 'top-right');
      map.on('click', (e) => {
        if (onSelectCoordsRef.current && e?.lngLat) {
          onSelectCoordsRef.current({
            latitude: Number(e.lngLat.lat.toFixed(4)),
            longitude: Number(e.lngLat.lng.toFixed(4)),
          });
        }
      });
      mapInstanceRef.current = map;

      return () => {
        markersRef.current.forEach((m) => m.remove());
        markersRef.current = [];
        map.remove();
        mapInstanceRef.current = null;
      };
    } catch (err) {
      setMapError(err?.message || 'Map initialization failed');
      return undefined;
    }
    // Initialize map once
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Fly to active location
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !selectedLocation) return;
    map.flyTo({
      center: [selectedLocation.longitude, selectedLocation.latitude],
      zoom: 4.4,
      duration: prefs.reducedMotion ? 0 : 900,
    });
  }, [selectedLocation, prefs.reducedMotion]);

  // Update optional licensed raster tile overlay when configured
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    const syncOverlay = () => {
      if (map.getLayer('weather-raster-layer')) map.removeLayer('weather-raster-layer');
      if (map.getSource('weather-raster-source')) map.removeSource('weather-raster-source');

      if (layerConfig.available && layerConfig.tileUrl) {
        map.addSource('weather-raster-source', {
          type: 'raster',
          tiles: [layerConfig.tileUrl],
          tileSize: 256,
          attribution: layerConfig.attribution || '',
        });
        map.addLayer({
          id: 'weather-raster-layer',
          type: 'raster',
          source: 'weather-raster-source',
          paint: { 'raster-opacity': 0.65 },
        });
      }
    };

    if (map.isStyleLoaded()) syncOverlay();
    else map.once('load', syncOverlay);
  }, [layerConfig]);

  // Render live Open-Meteo vector station markers
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    const allCities = selectedLocation && !cities.some((c) => c.id === selectedLocation.id)
      ? [selectedLocation, ...cities]
      : cities;

    allCities.forEach((city) => {
      const w = cityWeatherMap[city.id];
      const metric = formatMetricForLayer(activeLayer, w, prefs.units);

      const el = document.createElement('button');
      el.type = 'button';
      el.style.cssText = `
        background: rgba(8, 16, 46, 0.9);
        color: #f8fafc;
        border: 1.5px solid ${city.id === selectedLocation?.id ? '#fbbf24' : '#38bdf8'};
        border-radius: 999px;
        padding: 4px 10px;
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
        box-shadow: 0 4px 14px rgba(0,0,0,0.4);
        white-space: nowrap;
      `;
      el.textContent = `${city.name}: ${metric}`;
      el.addEventListener('click', () => onSelectCity?.(city));

      const marker = new Marker({ element: el })
        .setLngLat([city.longitude, city.latitude])
        .addTo(map);
      markersRef.current.push(marker);
    });
  }, [cities, cityWeatherMap, activeLayer, prefs.units, selectedLocation, onSelectCity]);

  return (
    <GlassCard>
      <SectionHeader>
        <SectionTitle>
          <Layers size={18} />
          {t('explorer.mapTitle')}
        </SectionTitle>
        <Badge>{t(`explorer.layers.${activeLayer}`)}</Badge>
      </SectionHeader>

      <LayerBar role="tablist" aria-label={t('explorer.mapTitle')}>
        {MAP_LAYERS.map((layer) => (
          <PillButton
            key={layer}
            type="button"
            role="tab"
            aria-selected={activeLayer === layer}
            $size="sm"
            $active={activeLayer === layer}
            onClick={() => setActiveLayer(layer)}
          >
            {t(`explorer.layers.${layer}`)}
          </PillButton>
        ))}
      </LayerBar>

      {activeLayer === 'radar' && !layerConfig.available ? (
        <NoticeBar role="status">{t('explorer.radarUnavailable')}</NoticeBar>
      ) : !layerConfig.tileUrl ? (
        <NoticeBar role="status">{t('explorer.stationOverlayNote')}</NoticeBar>
      ) : null}

      {mapError ? (
        <NoticeBar>{mapError}</NoticeBar>
      ) : (
        <MapFrame ref={mapContainerRef} aria-label={t('explorer.mapTitle')} />
      )}
    </GlassCard>
  );
}
