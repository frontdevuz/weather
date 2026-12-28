import { BarChart3, Clock, Droplets, LayoutGrid, Wind } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import styled from 'styled-components';
import { usePreferences } from '../../context/PreferencesContext.jsx';
import { useWeather } from '../../context/WeatherContext.jsx';
import { formatLocalTime } from '../../utils/formatters.js';
import {
  formatPrecipitation,
  formatPressure,
  formatTemperature,
  formatVisibility,
  formatWindSpeed,
} from '../../utils/units.js';
import { SimpleLineChart } from '../charts/SimpleLineChart.jsx';
import { GlassCard, PillButton, SectionHeader, SectionTitle } from '../common/GlassCard.jsx';
import { WeatherIcon } from '../common/WeatherIcon.jsx';

const HourCard = styled.button`
  flex: 0 0 106px;
  scroll-snap-align: start;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.45rem;
  padding: 0.85rem 0.65rem;
  border-radius: var(--radius-md);
  border: 1px solid
    ${({ $selected, theme }) => ($selected ? theme.colors.accentBlue : theme.colors.border)};
  background: ${({ $selected, theme }) =>
    $selected ? 'rgba(56, 189, 248, 0.16)' : theme.colors.bgElevated};
  color: ${({ theme }) => theme.colors.textPrimary};
  cursor: pointer;
  transition: transform 0.16s ease, border-color 0.16s ease;

  &:hover {
    transform: translateY(-2px);
    border-color: ${({ theme }) => theme.colors.accentBlue};
  }

  @media (max-width: 480px) {
    flex: 0 0 92px;
    padding: 0.72rem 0.5rem;
    gap: 0.35rem;
  }
`;

const DetailStrip = styled.div`
  margin-top: 0.85rem;
  padding: 0.72rem 0.9rem;
  border-radius: var(--radius-md);
  background: ${({ theme }) => theme.colors.bgElevated};
  border: 1px solid ${({ theme }) => theme.colors.border};
  display: flex;
  flex-wrap: wrap;
  gap: 0.55rem 0.95rem;
  font-size: 0.82rem;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

export function HourlyForecastStrip() {
  const { t, i18n } = useTranslation();
  const { prefs } = usePreferences();
  const { weather } = useWeather();
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [viewMode, setViewMode] = useState('cards');

  const hourly = weather?.hourly || [];
  const tz = weather?.location?.timezone;

  const chartData = useMemo(
    () =>
      hourly.map((h) => {
        const tempVal =
          h.temperature !== null && h.temperature !== undefined
            ? prefs.units.temperature === 'f'
              ? (h.temperature * 9) / 5 + 32
              : h.temperature
            : 0;
        return {
          label: formatLocalTime(h.time, i18n.language, tz),
          temp: Number(tempVal.toFixed(1)),
          rainProb: h.precipitationProbability ?? 0,
        };
      }),
    [hourly, i18n.language, tz, prefs.units.temperature]
  );

  if (!hourly.length) return null;

  const activeHour = hourly[selectedIdx] || hourly[0];

  return (
    <GlassCard aria-label={t('weather.hourlyTitle')}>
      <SectionHeader>
        <SectionTitle>
          <Clock size={18} aria-hidden="true" />
          {t('weather.hourlyTitle')}
        </SectionTitle>

        <div style={{ display: 'flex', gap: '0.4rem' }}>
          <PillButton
            type="button"
            $size="sm"
            $active={viewMode === 'cards'}
            onClick={() => setViewMode('cards')}
          >
            <LayoutGrid size={13} /> {t('weather.hourlyCards')}
          </PillButton>
          <PillButton
            type="button"
            $size="sm"
            $active={viewMode === 'chart'}
            onClick={() => setViewMode('chart')}
          >
            <BarChart3 size={13} /> {t('weather.hourlyChart')}
          </PillButton>
        </div>
      </SectionHeader>

      {viewMode === 'cards' ? (
        <div className="weatherly-scroll-row" role="list">
          {hourly.map((hour, idx) => (
            <HourCard
              key={hour.time}
              type="button"
              role="listitem"
              $selected={idx === selectedIdx}
              onClick={() => setSelectedIdx(idx)}
            >
              <span style={{ fontSize: '0.78rem', fontWeight: 600, opacity: 0.85 }}>
                {formatLocalTime(hour.time, i18n.language, tz)}
              </span>
              <WeatherIcon icon={hour.icon} isDay={hour.isDay} size={26} />
              <strong style={{ fontSize: '1.05rem' }}>
                {formatTemperature(hour.temperature, prefs.units.temperature)}
              </strong>
              <span style={{ fontSize: '0.74rem', color: '#38bdf8', display: 'flex', alignItems: 'center', gap: '3px' }}>
                <Droplets size={11} /> {hour.precipitationProbability ?? 0}%
              </span>
              <span style={{ fontSize: '0.72rem', opacity: 0.75, display: 'flex', alignItems: 'center', gap: '3px' }}>
                <Wind size={11} /> {formatWindSpeed(hour.windSpeed, prefs.units.wind)}
              </span>
            </HourCard>
          ))}
        </div>
      ) : (
        <div style={{ marginBottom: '0.5rem' }}>
          <div style={{ display: 'flex', gap: '1rem', fontSize: '0.76rem', opacity: 0.8, marginBottom: '0.35rem', flexWrap: 'wrap' }}>
            <span style={{ color: '#38bdf8', fontWeight: 600 }}>
              ● {t('settings.temperatureUnit')} (°{prefs.units.temperature.toUpperCase()})
            </span>
            <span style={{ color: '#a855f7', fontWeight: 600 }}>
              ┄ {t('weather.rainProb')} (%)
            </span>
          </div>
          <SimpleLineChart
            data={chartData}
            valueKey="temp"
            secondaryKey="rainProb"
            color="#38bdf8"
            secondaryColor="#a855f7"
            height={190}
          />
        </div>
      )}

      {activeHour && (
        <DetailStrip>
          <strong>{formatLocalTime(activeHour.time, i18n.language, tz)}</strong>
          <span>{t(`weather.conditions.${activeHour.conditionKey}`)}</span>
          <span>
            {t('weather.feelsLike')}: {formatTemperature(activeHour.apparentTemperature, prefs.units.temperature)}
          </span>
          <span>
            {t('weather.humidity')}: {activeHour.humidity ?? '—'}%
          </span>
          <span>
            {t('weather.dewPoint')}: {formatTemperature(activeHour.dewPoint, prefs.units.temperature)}
          </span>
          <span>
            {t('weather.pressure')}: {formatPressure(activeHour.pressure, prefs.units.pressure)}
          </span>
          <span>
            {t('weather.visibility')}: {formatVisibility(activeHour.visibility, prefs.units.visibility)}
          </span>
          <span>
            {t('weather.precipitation')}: {formatPrecipitation(activeHour.precipitation, prefs.units.precipitation)}
          </span>
          <span>
            {t('weather.uvIndex')}: {activeHour.uvIndex !== null ? Number(activeHour.uvIndex).toFixed(1) : '—'}
          </span>
        </DetailStrip>
      )}
    </GlassCard>
  );
}
