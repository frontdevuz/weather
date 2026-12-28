import { motion } from 'framer-motion';
import {
  LocateFixed,
  MapPin,
  RefreshCw,
  Star,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { lazy, Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import styled from 'styled-components';
import { WEATHER_SCENES } from '../../constants/weatherCodes.js';
import { usePreferences } from '../../context/PreferencesContext.jsx';
import { useWeather } from '../../context/WeatherContext.jsx';
import { countryCodeToFlag, formatLocalTime } from '../../utils/formatters.js';
import { formatTemperature } from '../../utils/units.js';
import { Badge, PillButton } from '../common/GlassCard.jsx';
import { LiveClock } from '../common/LiveClock.jsx';
import { WeatherIcon } from '../common/WeatherIcon.jsx';

const WeatherSceneCanvas = lazy(() =>
  import('../../three/scenes/WeatherSceneCanvas.jsx').then((m) => ({
    default: m.WeatherSceneCanvas,
  }))
);

const HeroCard = styled(motion.section)`
  position: relative;
  border-radius: var(--radius-xl);
  overflow: hidden;
  min-height: 290px;
  border: 1px solid ${({ theme }) => theme.colors.borderStrong};
  box-shadow: ${({ theme }) => theme.shadows.card};
  display: flex;
  align-items: stretch;

  @media (min-width: 768px) {
    min-height: 360px;
  }

  @media (max-width: 640px) {
    min-height: 265px;
    border-radius: var(--radius-lg);
  }
`;

const SceneLayer = styled.div`
  position: absolute;
  inset: 0;
  z-index: 0;
`;

const ScrimOverlay = styled.div`
  position: absolute;
  inset: 0;
  z-index: 1;
  background: linear-gradient(
    110deg,
    rgba(5, 10, 30, 0.78) 0%,
    rgba(7, 15, 42, 0.52) 52%,
    rgba(8, 14, 38, 0.32) 100%
  );
`;

const ContentLayer = styled.div`
  position: relative;
  z-index: 2;
  width: 100%;
  min-width: 0;
  padding: 1.05rem;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 1.1rem;
  color: #f8fafc;

  @media (min-width: 768px) {
    padding: 2.25rem;
    gap: 1.5rem;
  }
`;

const TopRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-start;
  gap: 0.8rem 1rem;
  min-width: 0;
`;

const LocationTitle = styled.h1`
  margin: 0;
  font-size: clamp(1.45rem, 3.2vw, 2.45rem);
  font-weight: 800;
  letter-spacing: -0.02em;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.45rem 0.6rem;
`;

const LocationSub = styled.p`
  margin: 0.25rem 0 0;
  font-size: 0.92rem;
  color: rgba(226, 232, 240, 0.85);
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
`;

const ActionGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
`;

const BottomRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 1.25rem;
`;

const TempBlock = styled.div`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.65rem 1rem;
  min-width: 0;
`;

const BigTemp = styled.div`
  font-size: clamp(2.65rem, 8.5vw, 5.2rem);
  font-weight: 800;
  line-height: 0.95;
  letter-spacing: -0.04em;
`;

const ConditionBlock = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  min-width: 0;

  .cond-label {
    font-size: clamp(1.02rem, 3.8vw, 1.2rem);
    font-weight: 700;
  }

  .feels-row {
    font-size: clamp(0.82rem, 2.8vw, 0.92rem);
    color: rgba(226, 232, 240, 0.9);
  }
`;

const MetaBadges = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.55rem;
`;

export function HeroWeatherCard() {
  const { t, i18n } = useTranslation();
  const { prefs, resolvedThemeMode, toggleFavorite, isFavorite, updateSetting } = usePreferences();
  const { location, weather, meta, isFetching, refetch, detectCurrentLocation, geoState } = useWeather();

  const current = weather?.current;
  const sceneId = current?.scene || WEATHER_SCENES.PARTLY_CLOUDY;
  const tempUnit = prefs.units.temperature;
  const fav = isFavorite(location);

  const updatedLabel = meta?.fetchedAt
    ? formatLocalTime(meta.fetchedAt, i18n.language, weather?.location?.timezone)
    : '—';

  return (
    <HeroCard
      initial={prefs.reducedMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      aria-label={`${location.name} ${t(`weather.conditions.${current?.conditionKey || 'unknown'}`)}`}
    >
      <SceneLayer>
        <Suspense fallback={<div style={{ width: '100%', height: '100%', background: '#0b1437' }} />}>
          <WeatherSceneCanvas
            sceneId={sceneId}
            themeMode={resolvedThemeMode}
            windSpeed={current?.windSpeed ?? 10}
            reducedMotionOverride={prefs.reducedMotion}
            qualityPreset={prefs.qualityPreset}
            thunderAudio={prefs.thunderAudio}
          />
        </Suspense>
      </SceneLayer>
      <ScrimOverlay />

      <ContentLayer>
        <TopRow>
          <div>
            <LocationTitle>
              <span>{countryCodeToFlag(location.countryCode)}</span>
              <span>{location.name}</span>
              {location.isCurrentLocation && (
                <Badge>
                  <MapPin size={12} /> {t('geolocation.currentLocation')}
                </Badge>
              )}
            </LocationTitle>
            <LocationSub>
              <span>{[location.admin1, location.country].filter(Boolean).join(', ')}</span>
              {weather?.location?.elevation !== null && weather?.location?.elevation !== undefined && (
                <span>• {Math.round(weather.location.elevation)} m</span>
              )}
              <span>• {weather?.location?.timezone || location.timezone}</span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', opacity: 0.82 }}>
                • {Number(location.latitude).toFixed(2)}°, {Number(location.longitude).toFixed(2)}°
              </span>
              {location.isCurrentLocation && location.accuracy ? (
                <Badge $tone="success">
                  {t('geolocation.accuracy', { meters: location.accuracy })}
                </Badge>
              ) : null}
            </LocationSub>
          </div>

          <ActionGroup>
            <LiveClock
              lang={i18n.language}
              timeZone={weather?.location?.timezone || location.timezone}
              liveLabel={t('status.live')}
            />

            <PillButton
              type="button"
              $size="sm"
              $active={Boolean(location.isCurrentLocation)}
              onClick={() => detectCurrentLocation({ silent: false })}
              disabled={geoState.loading}
              aria-label={t('search.detectLocation')}
            >
              <LocateFixed size={14} className={geoState.loading ? 'spin' : ''} />
              {geoState.loading ? t('geolocation.detecting') : t('geolocation.myLocation')}
            </PillButton>

            {sceneId === WEATHER_SCENES.THUNDERSTORM && (
              <PillButton
                type="button"
                $size="sm"
                $active={prefs.thunderAudio}
                onClick={() => updateSetting('thunderAudio', !prefs.thunderAudio)}
                aria-label={t('weather.thunderAudio')}
              >
                {prefs.thunderAudio ? <Volume2 size={14} /> : <VolumeX size={14} />}
                {t('weather.thunderAudio')}
              </PillButton>
            )}

            <PillButton
              type="button"
              $size="sm"
              $active={fav}
              onClick={() => toggleFavorite(location)}
              aria-pressed={fav}
            >
              <Star size={14} fill={fav ? 'currentColor' : 'none'} />
              {fav ? t('weather.removeFavorite') : t('weather.addFavorite')}
            </PillButton>

            <PillButton
              type="button"
              $size="sm"
              onClick={() => refetch()}
              disabled={isFetching}
              aria-label={t('weather.retry')}
            >
              <RefreshCw size={14} className={isFetching ? 'spin' : ''} />
            </PillButton>
          </ActionGroup>
        </TopRow>

        <BottomRow>
          <TempBlock>
            <WeatherIcon icon={current?.icon} isDay={current?.isDay ?? true} size={58} />
            <BigTemp>{formatTemperature(current?.temperature, tempUnit)}</BigTemp>
            <ConditionBlock>
              <span className="cond-label">
                {t(`weather.conditions.${current?.conditionKey || 'unknown'}`)}
              </span>
              <span className="feels-row">
                {t('weather.feelsLike')}: {formatTemperature(current?.apparentTemperature, tempUnit)}
                {' • '}
                {t('weather.high')} {formatTemperature(current?.tempMaxToday, tempUnit)} /{' '}
                {t('weather.low')} {formatTemperature(current?.tempMinToday, tempUnit)}
              </span>
            </ConditionBlock>
          </TempBlock>

          <MetaBadges>
            <Badge $tone="purple">
              {t('weather.sceneMode')}: {t(`weather.scenes.${sceneId}`)}
            </Badge>
            <Badge $tone={meta?.isStale ? 'warn' : 'success'}>
              {meta?.isStale ? t('status.stale') : t('status.lastUpdated', { time: updatedLabel })}
            </Badge>
          </MetaBadges>
        </BottomRow>
      </ContentLayer>
    </HeroCard>
  );
}
