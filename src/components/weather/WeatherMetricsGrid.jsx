import {
  Cloud,
  Droplets,
  Eye,
  Gauge,
  Sun,
  Sunrise,
  Sunset,
  Umbrella,
  Wind,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import styled from 'styled-components';
import { usePreferences } from '../../context/PreferencesContext.jsx';
import { useWeather } from '../../context/WeatherContext.jsx';
import { formatDurationSeconds, formatLocalTime } from '../../utils/formatters.js';
import {
  formatPrecipitation,
  formatPressure,
  formatTemperature,
  formatVisibility,
  formatWindSpeed,
  getCompassDirection,
} from '../../utils/units.js';
import { GlassCard } from '../common/GlassCard.jsx';

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.65rem;

  @media (min-width: 720px) {
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 0.9rem;
  }
`;

const MetricTile = styled(GlassCard)`
  padding: 0.8rem 0.82rem;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  min-width: 0;

  @media (min-width: 720px) {
    padding: 1rem 1.1rem;
    gap: 0.45rem;
  }
`;

const DaylightTrack = styled.div`
  position: relative;
  height: 6px;
  border-radius: 999px;
  background: rgba(148, 163, 184, 0.24);
  margin-top: 0.25rem;
  overflow: visible;
`;

const DaylightFill = styled.div`
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, #f59e0b, #fbbf24, #38bdf8);
  width: ${({ $pct }) => `${$pct}%`};
`;

const SunDot = styled.span`
  position: absolute;
  top: 50%;
  left: ${({ $pct }) => `${$pct}%`};
  transform: translate(-50%, -50%);
  width: 11px;
  height: 11px;
  border-radius: 999px;
  background: #fde047;
  box-shadow: 0 0 8px #f59e0b;
  border: 2px solid #fff;
`;

const MetricLabel = styled.div`
  display: flex;
  align-items: center;
  gap: 0.35rem;
  font-size: clamp(0.68rem, 2.5vw, 0.78rem);
  font-weight: 600;
  color: ${({ theme }) => theme.colors.textMuted};
  text-transform: uppercase;
  letter-spacing: 0.03em;
  overflow-wrap: anywhere;

  svg {
    flex-shrink: 0;
  }
`;

const MetricValue = styled.div`
  font-size: clamp(1.08rem, 4.4vw, 1.38rem);
  font-weight: 800;
  letter-spacing: -0.02em;
  color: ${({ theme }) => theme.colors.textPrimary};
  overflow-wrap: anywhere;
`;

const MetricSub = styled.div`
  font-size: clamp(0.73rem, 2.6vw, 0.8rem);
  color: ${({ theme }) => theme.colors.textSecondary};
  overflow-wrap: anywhere;
`;

export function WeatherMetricsGrid() {
  const { t, i18n } = useTranslation();
  const { prefs } = usePreferences();
  const { weather } = useWeather();

  const current = weather?.current;
  const tz = weather?.location?.timezone;
  if (!current) return null;

  let daylightPct = null;
  if (current.sunrise && current.sunset && current.time) {
    const start = Date.parse(current.sunrise);
    const end = Date.parse(current.sunset);
    const now = Date.parse(current.time);
    if (Number.isFinite(start) && Number.isFinite(end) && Number.isFinite(now) && end > start) {
      daylightPct = Math.round(Math.min(100, Math.max(0, ((now - start) / (end - start)) * 100)));
    }
  }

  const tiles = [
    {
      id: 'humidity',
      label: t('weather.humidity'),
      icon: Droplets,
      value: current.humidity !== null ? `${Math.round(current.humidity)}%` : '—',
      sub: `${t('weather.dewPoint')}: ${formatTemperature(current.dewPoint, prefs.units.temperature)}`,
    },
    {
      id: 'wind',
      label: t('weather.wind'),
      icon: Wind,
      value: formatWindSpeed(current.windSpeed, prefs.units.wind),
      sub: `${getCompassDirection(current.windDirection)} • ${t('weather.gusts')}: ${formatWindSpeed(
        current.windGusts,
        prefs.units.wind
      )}`,
    },
    {
      id: 'pressure',
      label: t('weather.pressure'),
      icon: Gauge,
      value: formatPressure(current.pressure, prefs.units.pressure),
      sub: `${t('weather.surfacePressure')}: ${formatPressure(current.surfacePressure, prefs.units.pressure)}`,
    },
    {
      id: 'visibility',
      label: t('weather.visibility'),
      icon: Eye,
      value: formatVisibility(current.visibility, prefs.units.visibility),
      sub: `${t('weather.cloudCover')}: ${current.cloudCover ?? '—'}%`,
    },
    {
      id: 'uv',
      label: t('weather.uvIndex'),
      icon: Sun,
      value: current.uvIndex !== null ? Number(current.uvIndex).toFixed(1) : '—',
      sub:
        current.uvIndex >= 8
          ? t('environment.uv.veryHigh')
          : current.uvIndex >= 6
            ? t('environment.uv.high')
            : current.uvIndex >= 3
              ? t('environment.uv.moderate')
              : t('environment.uv.low'),
    },
    {
      id: 'precipitation',
      label: t('weather.precipitation'),
      icon: Umbrella,
      value: formatPrecipitation(current.precipitation, prefs.units.precipitation),
      sub: `${t('weather.rainProb')}: ${current.precipitationProbability ?? 0}%`,
    },
    {
      id: 'sunrise',
      label: t('weather.sunrise'),
      icon: Sunrise,
      value: formatLocalTime(current.sunrise, i18n.language, tz),
      sub: `${t('weather.daylight')}: ${formatDurationSeconds(current.daylightDuration)}`,
      progressPct: daylightPct,
    },
    {
      id: 'sunset',
      label: t('weather.sunset'),
      icon: Sunset,
      value: formatLocalTime(current.sunset, i18n.language, tz),
      sub: `${t('weather.cloudCover')}: ${current.cloudCover ?? 0}%`,
    },
  ];

  return (
    <Grid aria-label="Current atmospheric metrics">
      {tiles.map((tile) => {
        const Icon = tile.icon || Cloud;
        return (
          <MetricTile key={tile.id} $interactive>
            <MetricLabel>
              <Icon size={14} aria-hidden="true" />
              {tile.label}
            </MetricLabel>
            <MetricValue>{tile.value}</MetricValue>
            <MetricSub>{tile.sub}</MetricSub>
            {tile.progressPct !== null && tile.progressPct !== undefined && (
              <DaylightTrack title={`${t('weather.daylightProgress')}: ${tile.progressPct}%`}>
                <DaylightFill $pct={tile.progressPct} />
                <SunDot $pct={tile.progressPct} />
              </DaylightTrack>
            )}
          </MetricTile>
        );
      })}
    </Grid>
  );
}
