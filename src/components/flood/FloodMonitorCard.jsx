import { useQuery } from '@tanstack/react-query';
import { Droplets } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import styled from 'styled-components';
import { useWeather } from '../../context/WeatherContext.jsx';
import { fetchFloodDischarge } from '../../services/api/openMeteo/floodService.js';
import { queryKeys } from '../../services/api/queryKeys.js';
import { normalizeFloodData } from '../../services/weatherNormalizer.js';
import { formatLocalDate } from '../../utils/formatters.js';
import { SimpleLineChart } from '../charts/SimpleLineChart.jsx';
import { GlassCard, SectionHeader, SectionSubtitle, SectionTitle } from '../common/GlassCard.jsx';

const Disclaimer = styled.div`
  margin-top: 0.85rem;
  padding: 0.65rem 0.9rem;
  border-radius: var(--radius-sm);
  background: rgba(245, 158, 11, 0.12);
  border: 1px solid rgba(245, 158, 11, 0.3);
  font-size: 0.8rem;
  line-height: 1.45;
`;

export function FloodMonitorCard() {
  const { t, i18n } = useTranslation();
  const { location } = useWeather();

  const floodQuery = useQuery({
    queryKey: queryKeys.flood(location.latitude, location.longitude),
    queryFn: async ({ signal }) => {
      const res = await fetchFloodDischarge({
        latitude: location.latitude,
        longitude: location.longitude,
        signal,
      });
      return normalizeFloodData(res.data);
    },
    staleTime: 30 * 60 * 1000,
    retry: 0,
  });

  const flood = floodQuery.data;
  const chartData = (flood?.series || []).map((item) => ({
    label: formatLocalDate(item.date, i18n.language, undefined, { month: 'short', day: 'numeric' }),
    discharge: item.discharge ?? item.dischargeMean ?? 0,
    dischargeMax: item.dischargeMax ?? item.discharge ?? 0,
  }));

  const latest = flood?.series?.[Math.min(14, (flood?.series?.length || 1) - 1)];

  return (
    <GlassCard>
      <SectionHeader>
        <div>
          <SectionTitle>
            <Droplets size={18} color="#38bdf8" />
            {t('environment.flood.title')}
          </SectionTitle>
          <SectionSubtitle>{flood?.source || 'Open-Meteo GloFAS Flood API'}</SectionSubtitle>
        </div>
      </SectionHeader>

      {floodQuery.isLoading && <p>{t('status.loadingWeather')}</p>}

      {!floodQuery.isLoading && (!flood || !flood.available) && (
        <p style={{ fontSize: '0.88rem', opacity: 0.85 }}>{t('environment.flood.unavailable')}</p>
      )}

      {flood?.available && (
        <>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.25rem', marginBottom: '0.85rem' }}>
            <div>
              <div style={{ fontSize: '0.75rem', opacity: 0.7 }}>{t('environment.flood.discharge')}</div>
              <strong style={{ fontSize: '1.35rem' }}>
                {latest?.discharge !== null && latest?.discharge !== undefined
                  ? `${latest.discharge.toFixed(1)} m³/s`
                  : '—'}
              </strong>
            </div>
            <div>
              <div style={{ fontSize: '0.75rem', opacity: 0.7 }}>{t('environment.flood.mean')}</div>
              <strong style={{ fontSize: '1.35rem' }}>
                {latest?.dischargeMean !== null && latest?.dischargeMean !== undefined
                  ? `${latest.dischargeMean.toFixed(1)} m³/s`
                  : '—'}
              </strong>
            </div>
            <div>
              <div style={{ fontSize: '0.75rem', opacity: 0.7 }}>{t('environment.flood.max')}</div>
              <strong style={{ fontSize: '1.35rem' }}>
                {latest?.dischargeMax !== null && latest?.dischargeMax !== undefined
                  ? `${latest.dischargeMax.toFixed(1)} m³/s`
                  : '—'}
              </strong>
            </div>
          </div>

          <SimpleLineChart
            data={chartData}
            valueKey="discharge"
            secondaryKey="dischargeMax"
            unit=" m³/s"
          />

          <Disclaimer role="note">{t('environment.flood.disclaimer')}</Disclaimer>
        </>
      )}
    </GlassCard>
  );
}
