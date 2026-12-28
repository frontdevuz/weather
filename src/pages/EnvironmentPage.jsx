import { useQuery } from '@tanstack/react-query';
import { CalendarClock, ShieldAlert, TrendingUp } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import styled from 'styled-components';
import { AirQualityDashboard } from '../components/air-quality/AirQualityDashboard.jsx';
import { UvIntelligenceCard } from '../components/air-quality/UvIntelligenceCard.jsx';
import { AlertsBanner } from '../components/alerts/AlertsBanner.jsx';
import { SimpleLineChart } from '../components/charts/SimpleLineChart.jsx';
import { Badge, GlassCard, PillButton, SectionHeader, SectionSubtitle, SectionTitle } from '../components/common/GlassCard.jsx';
import { FloodMonitorCard } from '../components/flood/FloodMonitorCard.jsx';
import { MarineExplorerCard } from '../components/marine/MarineExplorerCard.jsx';
import { usePreferences } from '../context/PreferencesContext.jsx';
import { useWeather } from '../context/WeatherContext.jsx';
import { fetchHistoricalWeather } from '../services/api/openMeteo/archiveService.js';
import { fetchClimateProjections } from '../services/api/openMeteo/climateService.js';
import { fetchExternalAlerts } from '../services/api/providers/alertProvider.js';
import { queryKeys } from '../services/api/queryKeys.js';
import { formatLocalDate } from '../utils/formatters.js';
import { formatPrecipitation, formatTemperature, formatWindSpeed } from '../utils/units.js';

const TwoCol = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 1.25rem;

  @media (min-width: 980px) {
    grid-template-columns: 1fr 1fr;
    align-items: start;
  }
`;

const DateInput = styled.input`
  background: ${({ theme }) => theme.colors.bgElevated};
  color: ${({ theme }) => theme.colors.textPrimary};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: var(--radius-sm);
  padding: 0.42rem 0.7rem;
  font-size: 0.85rem;
  max-width: 100%;

  @media (max-width: 640px) {
    font-size: 16px;
  }
`;

function isoDaysAgo(daysAgo) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().slice(0, 10);
}

export function EnvironmentPage() {
  const { t, i18n } = useTranslation();
  const { prefs } = usePreferences();
  const { location } = useWeather();

  const [startDate, setStartDate] = useState(() => isoDaysAgo(35));
  const [endDate, setEndDate] = useState(() => isoDaysAgo(7));
  const [loadClimate, setLoadClimate] = useState(false);

  const archiveQuery = useQuery({
    queryKey: queryKeys.archive(location.latitude, location.longitude, startDate, endDate),
    queryFn: ({ signal }) =>
      fetchHistoricalWeather({
        latitude: location.latitude,
        longitude: location.longitude,
        startDate,
        endDate,
        signal,
      }),
    enabled: Boolean(startDate && endDate && startDate <= endDate),
    staleTime: 60 * 60 * 1000,
    retry: 0,
  });

  const climateQuery = useQuery({
    queryKey: queryKeys.climate(location.latitude, location.longitude, '2026-01-01', '2035-12-31'),
    queryFn: ({ signal }) =>
      fetchClimateProjections({
        latitude: location.latitude,
        longitude: location.longitude,
        startDate: '2026-01-01',
        endDate: '2035-12-31',
        signal,
      }),
    enabled: loadClimate,
    staleTime: 12 * 60 * 60 * 1000,
    retry: 0,
  });

  const alertsQuery = useQuery({
    queryKey: queryKeys.alerts(location.latitude, location.longitude, location.countryCode),
    queryFn: ({ signal }) =>
      fetchExternalAlerts({
        latitude: location.latitude,
        longitude: location.longitude,
        countryCode: location.countryCode,
        signal,
      }),
    staleTime: 15 * 60 * 1000,
    retry: 0,
  });

  const archiveSummary = useMemo(() => {
    const daily = archiveQuery.data?.data?.daily;
    if (!daily || !Array.isArray(daily.time) || !daily.time.length) return null;

    const highs = (daily.temperature_2m_max || []).filter((v) => v !== null);
    const lows = (daily.temperature_2m_min || []).filter((v) => v !== null);
    const precips = (daily.precipitation_sum || []).filter((v) => v !== null);
    const winds = (daily.wind_speed_10m_max || []).filter((v) => v !== null);

    const avg = (arr) => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : null);

    return {
      avgHigh: avg(highs),
      avgLow: avg(lows),
      totalPrecip: precips.reduce((a, b) => a + b, 0),
      maxWind: winds.length ? Math.max(...winds) : null,
      series: daily.time.map((date, idx) => ({
        label: formatLocalDate(date, i18n.language, undefined, { month: 'short', day: 'numeric' }),
        tempMax: daily.temperature_2m_max?.[idx] ?? 0,
        tempMin: daily.temperature_2m_min?.[idx] ?? 0,
      })),
    };
  }, [archiveQuery.data, i18n.language]);

  const climateSeries = useMemo(() => {
    const daily = climateQuery.data?.data?.daily;
    if (!daily || !Array.isArray(daily.time)) return [];
    // Aggregate yearly mean temperature for clear multi-year climate trend visualization
    const byYear = {};
    daily.time.forEach((date, idx) => {
      const year = date.slice(0, 4);
      const val = daily.temperature_2m_mean?.[idx];
      if (val !== null && val !== undefined) {
        if (!byYear[year]) byYear[year] = [];
        byYear[year].push(val);
      }
    });
    return Object.entries(byYear).map(([year, vals]) => ({
      label: year,
      meanTemp: vals.reduce((a, b) => a + b, 0) / vals.length,
    }));
  }, [climateQuery.data]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div>
        <h1 style={{ margin: '0 0 0.25rem', fontSize: 'clamp(1.32rem, 4.5vw, 1.65rem)' }}>{t('environment.title')}</h1>
        <p style={{ margin: 0, opacity: 0.78, fontSize: '0.92rem' }}>{t('environment.subtitle')}</p>
      </div>

      <GlassCard>
        <SectionHeader>
          <div>
            <SectionTitle>
              <ShieldAlert size={18} color="#fbbf24" />
              {t('environment.alerts.title')}
            </SectionTitle>
            <SectionSubtitle>{t('environment.alerts.coverageNote')}</SectionSubtitle>
          </div>
        </SectionHeader>
        <AlertsBanner externalAlerts={alertsQuery.data?.alerts || []} />
        {alertsQuery.data?.providerStatus?.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.75rem' }}>
            {alertsQuery.data.providerStatus.map((ps) => (
              <Badge key={ps.name} $tone={ps.status === 'connected' ? 'success' : 'info'}>
                {ps.name}: {ps.status}
              </Badge>
            ))}
          </div>
        )}
      </GlassCard>

      <TwoCol>
        <AirQualityDashboard />
        <UvIntelligenceCard />
      </TwoCol>

      <TwoCol>
        <MarineExplorerCard />
        <FloodMonitorCard />
      </TwoCol>

      <GlassCard>
        <SectionHeader>
          <div>
            <SectionTitle>
              <CalendarClock size={18} color="#38bdf8" />
              {t('environment.historical.title')}
            </SectionTitle>
            <SectionSubtitle>{t('environment.historical.subtitle')}</SectionSubtitle>
          </div>
          <Badge $tone="purple">{t('environment.historical.badge')}</Badge>
        </SectionHeader>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center', marginBottom: '1rem' }}>
          <label style={{ fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            {t('environment.historical.startDate')}
            <DateInput type="date" value={startDate} max={endDate} onChange={(e) => setStartDate(e.target.value)} />
          </label>
          <label style={{ fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            {t('environment.historical.endDate')}
            <DateInput
              type="date"
              value={endDate}
              min={startDate}
              max={isoDaysAgo(2)}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </label>
        </div>

        {archiveQuery.isLoading && <p>{t('status.loadingWeather')}</p>}
        {archiveQuery.isError && <p>{t('environment.historical.unavailable')}</p>}

        {archiveSummary && (
          <>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.25rem', marginBottom: '0.85rem' }}>
              <div>
                <div style={{ fontSize: '0.75rem', opacity: 0.7 }}>{t('environment.historical.avgHigh')}</div>
                <strong>{formatTemperature(archiveSummary.avgHigh, prefs.units.temperature, 1)}</strong>
              </div>
              <div>
                <div style={{ fontSize: '0.75rem', opacity: 0.7 }}>{t('environment.historical.avgLow')}</div>
                <strong>{formatTemperature(archiveSummary.avgLow, prefs.units.temperature, 1)}</strong>
              </div>
              <div>
                <div style={{ fontSize: '0.75rem', opacity: 0.7 }}>{t('environment.historical.totalPrecip')}</div>
                <strong>{formatPrecipitation(archiveSummary.totalPrecip, prefs.units.precipitation)}</strong>
              </div>
              <div>
                <div style={{ fontSize: '0.75rem', opacity: 0.7 }}>{t('environment.historical.maxWind')}</div>
                <strong>{formatWindSpeed(archiveSummary.maxWind, prefs.units.wind)}</strong>
              </div>
            </div>
            <SimpleLineChart data={archiveSummary.series} valueKey="tempMax" secondaryKey="tempMin" unit="°C" />
          </>
        )}
      </GlassCard>

      <GlassCard>
        <SectionHeader>
          <div>
            <SectionTitle>
              <TrendingUp size={18} color="#a855f7" />
              {t('environment.climate.title')}
            </SectionTitle>
            <SectionSubtitle>{t('environment.climate.subtitle')}</SectionSubtitle>
          </div>
          <Badge $tone="warn">{t('environment.climate.badge')}</Badge>
        </SectionHeader>

        {!loadClimate ? (
          <PillButton type="button" $active onClick={() => setLoadClimate(true)}>
            {t('environment.climate.loadClimate')}
          </PillButton>
        ) : climateQuery.isLoading ? (
          <p>{t('status.loadingWeather')}</p>
        ) : climateSeries.length > 0 ? (
          <SimpleLineChart data={climateSeries} valueKey="meanTemp" unit="°C" />
        ) : (
          <p>{t('environment.historical.unavailable')}</p>
        )}

        <p style={{ margin: '0.85rem 0 0', fontSize: '0.8rem', opacity: 0.76 }}>
          {t('environment.climate.disclaimer')}
        </p>
      </GlassCard>
    </div>
  );
}
