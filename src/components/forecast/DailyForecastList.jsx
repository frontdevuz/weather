import { CalendarDays, ChevronDown, ChevronUp, Droplets, Wind } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import styled from 'styled-components';
import { usePreferences } from '../../context/PreferencesContext.jsx';
import { useWeather } from '../../context/WeatherContext.jsx';
import { formatLocalDate, formatLocalTime } from '../../utils/formatters.js';
import { formatPrecipitation, formatTemperature, formatWindSpeed } from '../../utils/units.js';
import { GlassCard, PillButton, SectionHeader, SectionTitle } from '../common/GlassCard.jsx';
import { WeatherIcon } from '../common/WeatherIcon.jsx';

const DayList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
`;

const DayItem = styled.div`
  border-radius: var(--radius-md);
  background: ${({ theme }) => theme.colors.bgElevated};
  border: 1px solid ${({ theme }) => theme.colors.border};
  overflow: hidden;
`;

const DayButton = styled.button`
  width: 100%;
  padding: 0.8rem 0.9rem;
  display: grid;
  grid-template-columns: minmax(0, 1.3fr) auto auto minmax(0, 1fr) auto;
  align-items: center;
  gap: 0.65rem;
  background: transparent;
  border: none;
  color: ${({ theme }) => theme.colors.textPrimary};
  cursor: pointer;
  text-align: left;

  @media (max-width: 640px) {
    padding: 0.72rem 0.7rem;
    gap: 0.45rem;
    grid-template-columns: minmax(0, 1.3fr) auto auto auto;
    .hide-mobile {
      display: none;
    }
  }
`;

const TempBarTrack = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  justify-content: flex-end;
  font-size: 0.88rem;
  font-weight: 700;
`;

const DayExpanded = styled.div`
  padding: 0.75rem 1rem 0.95rem;
  border-top: 1px solid ${({ theme }) => theme.colors.border};
  display: flex;
  flex-wrap: wrap;
  gap: 1.15rem;
  font-size: 0.83rem;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

export function DailyForecastList() {
  const { t, i18n } = useTranslation();
  const { prefs } = usePreferences();
  const { weather, forecastDays, setForecastDays } = useWeather();
  const [expandedDate, setExpandedDate] = useState(null);

  const daily = weather?.daily || [];
  const tz = weather?.location?.timezone;
  if (!daily.length) return null;

  return (
    <GlassCard aria-label={t('weather.dailyTitle', { days: daily.length })}>
      <SectionHeader>
        <SectionTitle>
          <CalendarDays size={18} aria-hidden="true" />
          {t('weather.dailyTitle', { days: daily.length })}
        </SectionTitle>
        <div style={{ display: 'flex', gap: '0.45rem' }}>
          <PillButton
            type="button"
            $size="sm"
            $active={forecastDays === 7}
            onClick={() => setForecastDays(7)}
          >
            {t('weather.show7Days')}
          </PillButton>
          <PillButton
            type="button"
            $size="sm"
            $active={forecastDays === 16}
            onClick={() => setForecastDays(16)}
          >
            {t('weather.show16Days')}
          </PillButton>
        </div>
      </SectionHeader>

      <DayList>
        {daily.map((day) => {
          const isOpen = expandedDate === day.date;
          return (
            <DayItem key={day.date}>
              <DayButton
                type="button"
                aria-expanded={isOpen}
                onClick={() => setExpandedDate(isOpen ? null : day.date)}
              >
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>
                    {formatLocalDate(day.date, i18n.language, tz)}
                  </div>
                  <div style={{ fontSize: '0.78rem', opacity: 0.75 }}>
                    {t(`weather.conditions.${day.conditionKey}`)}
                  </div>
                </div>

                <WeatherIcon icon={day.icon} isDay size={24} />

                <span
                  className="hide-mobile"
                  style={{ fontSize: '0.8rem', color: '#38bdf8', display: 'flex', alignItems: 'center', gap: '4px' }}
                >
                  <Droplets size={13} /> {day.precipitationProbabilityMax ?? 0}%
                </span>

                <TempBarTrack>
                  <span style={{ opacity: 0.65 }}>
                    {formatTemperature(day.tempMin, prefs.units.temperature)}
                  </span>
                  <span style={{ opacity: 0.4 }}>/</span>
                  <span>{formatTemperature(day.tempMax, prefs.units.temperature)}</span>
                </TempBarTrack>

                {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </DayButton>

              {isOpen && (
                <DayExpanded>
                  <span>
                    <Wind size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                    {t('weather.wind')}: {formatWindSpeed(day.windSpeedMax, prefs.units.wind)} (
                    {t('weather.gusts')} {formatWindSpeed(day.windGustsMax, prefs.units.wind)})
                  </span>
                  <span>
                    {t('weather.precipitation')}:{' '}
                    {formatPrecipitation(day.precipitationSum, prefs.units.precipitation)}
                  </span>
                  <span>
                    {t('weather.uvIndex')}: {day.uvIndexMax !== null ? Number(day.uvIndexMax).toFixed(1) : '—'}
                  </span>
                  <span>
                    {t('weather.sunrise')}: {formatLocalTime(day.sunrise, i18n.language, tz)}
                  </span>
                  <span>
                    {t('weather.sunset')}: {formatLocalTime(day.sunset, i18n.language, tz)}
                  </span>
                </DayExpanded>
              )}
            </DayItem>
          );
        })}
      </DayList>
    </GlassCard>
  );
}
