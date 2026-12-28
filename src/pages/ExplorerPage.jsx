import { useQueries } from '@tanstack/react-query';
import { Globe, MapPin } from 'lucide-react';
import { lazy, Suspense, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { GlassCard, PillButton, SectionHeader, SectionSubtitle, SectionTitle } from '../components/common/GlassCard.jsx';
import { WeatherIcon } from '../components/common/WeatherIcon.jsx';
import { GlobalWeatherMap } from '../components/maps/GlobalWeatherMap.jsx';
import { GLOBAL_HUB_CITIES } from '../constants/cities.js';
import { usePreferences } from '../context/PreferencesContext.jsx';
import { useWeather } from '../context/WeatherContext.jsx';
import { fetchForecast } from '../services/api/openMeteo/forecastService.js';
import { reverseGeocode } from '../services/api/openMeteo/geocodingService.js';
import { queryKeys } from '../services/api/queryKeys.js';
import { normalizeForecast } from '../services/weatherNormalizer.js';
import { countryCodeToFlag } from '../utils/formatters.js';
import { formatTemperature, formatWindSpeed } from '../utils/units.js';

const EarthGlobeCanvas = lazy(() =>
  import('../three/globe/EarthGlobeCanvas.jsx').then((m) => ({
    default: m.EarthGlobeCanvas,
  }))
);

const ExplorerGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 1.25rem;
`;

const SelectedBanner = styled(GlassCard)`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
`;

export function ExplorerPage() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { prefs } = usePreferences();
  const { location, weather, selectLocation } = useWeather();

  // Fetch live snapshot weather for global hub cities to populate globe & map pins
  const hubQueries = useQueries({
    queries: GLOBAL_HUB_CITIES.map((city) => ({
      queryKey: queryKeys.forecast(city.latitude, city.longitude, 1),
      queryFn: async ({ signal }) => {
        const res = await fetchForecast({
          latitude: city.latitude,
          longitude: city.longitude,
          forecastDays: 1,
          signal,
        });
        return normalizeForecast(res.data, city);
      },
      staleTime: 15 * 60 * 1000,
    })),
  });

  const cityWeatherMap = useMemo(() => {
    const map = {};
    GLOBAL_HUB_CITIES.forEach((city, idx) => {
      const data = hubQueries[idx]?.data;
      if (data) {
        map[city.id] = {
          ...data,
          temperature: data.current.temperature,
        };
      }
    });
    if (weather && location) {
      map[location.id] = {
        ...weather,
        temperature: weather.current.temperature,
      };
    }
    return map;
  }, [hubQueries, location, weather]);

  const handleSelectCoordinates = async ({ latitude, longitude }) => {
    const resolved = await reverseGeocode({
      latitude,
      longitude,
      language: i18n.language,
    });
    selectLocation(resolved);
  };

  return (
    <ExplorerGrid>
      <div>
        <h1 style={{ margin: '0 0 0.25rem', fontSize: 'clamp(1.32rem, 4.5vw, 1.65rem)' }}>{t('explorer.title')}</h1>
        <p style={{ margin: 0, opacity: 0.78, fontSize: '0.92rem' }}>{t('explorer.subtitle')}</p>
      </div>

      <SelectedBanner>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', minWidth: 0, flex: '1 1 220px' }}>
          <WeatherIcon icon={weather?.current?.icon} isDay={weather?.current?.isDay ?? true} size={36} />
          <div>
            <div style={{ fontSize: '0.75rem', opacity: 0.7, textTransform: 'uppercase', fontWeight: 700 }}>
              <MapPin size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
              {t('explorer.selectedPoint')}
            </div>
            <strong style={{ fontSize: '1.15rem' }}>
              {countryCodeToFlag(location.countryCode)} {location.name}{' '}
              {location.country ? `— ${location.country}` : ''}
            </strong>
            <div style={{ fontSize: '0.84rem', opacity: 0.85 }}>
              {formatTemperature(weather?.current?.temperature, prefs.units.temperature)} •{' '}
              {t(`weather.conditions.${weather?.current?.conditionKey || 'unknown'}`)} •{' '}
              {formatWindSpeed(weather?.current?.windSpeed, prefs.units.wind)}
            </div>
          </div>
        </div>

        <PillButton type="button" $active onClick={() => navigate('/')}>
          {t('explorer.openInDashboard')}
        </PillButton>
      </SelectedBanner>

      <GlassCard>
        <SectionHeader>
          <div>
            <SectionTitle>
              <Globe size={18} color="#38bdf8" />
              {t('explorer.globeTitle')}
            </SectionTitle>
            <SectionSubtitle>{t('explorer.globeHint')}</SectionSubtitle>
          </div>
        </SectionHeader>

        <Suspense fallback={<div style={{ height: 480, display: 'grid', placeItems: 'center' }}>{t('status.loadingWeather')}</div>}>
          <EarthGlobeCanvas
            selectedLocation={location}
            markers={GLOBAL_HUB_CITIES}
            cityWeatherMap={cityWeatherMap}
            onSelectCity={(city) => selectLocation(city)}
            onSelectCoordinates={handleSelectCoordinates}
            reducedMotion={prefs.reducedMotion}
          />
        </Suspense>
      </GlassCard>

      <GlobalWeatherMap
        selectedLocation={location}
        cities={GLOBAL_HUB_CITIES}
        cityWeatherMap={cityWeatherMap}
        onSelectCity={(city) => selectLocation(city)}
        onSelectCoordinates={handleSelectCoordinates}
      />
    </ExplorerGrid>
  );
}
