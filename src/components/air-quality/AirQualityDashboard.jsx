import { Activity, Wind } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import styled from 'styled-components';
import { useWeather } from '../../context/WeatherContext.jsx';
import { formatLocalTime, formatNumber } from '../../utils/formatters.js';
import { Badge, GlassCard, SectionHeader, SectionSubtitle, SectionTitle } from '../common/GlassCard.jsx';
import { SimpleLineChart } from '../charts/SimpleLineChart.jsx';

const AqiComparison = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 0.9rem;
  margin-bottom: 1.1rem;

  @media (min-width: 680px) {
    grid-template-columns: 1fr 1fr;
  }
`;

const IndexCard = styled.div`
  padding: 1rem 1.15rem;
  border-radius: var(--radius-md);
  background: ${({ theme }) => theme.colors.bgElevated};
  border: 1px solid ${({ theme }) => theme.colors.border};
`;

const ScaleBar = styled.div`
  height: 8px;
  border-radius: 999px;
  background: linear-gradient(90deg, #22c55e 0%, #eab308 35%, #f97316 60%, #ef4444 80%, #a855f7 100%);
  position: relative;
  margin: 0.7rem 0 0.4rem;
`;

const ScaleThumb = styled.div`
  position: absolute;
  top: -4px;
  width: 16px;
  height: 16px;
  border-radius: 999px;
  background: #ffffff;
  border: 3px solid ${({ $color }) => $color || '#38bdf8'};
  left: ${({ $pct }) => `${Math.min(98, Math.max(0, $pct))}%`};
  transform: translateX(-50%);
`;

const PollutantsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0.65rem;

  @media (min-width: 680px) {
    grid-template-columns: repeat(4, 1fr);
  }
`;

const PollutantItem = styled.div`
  padding: 0.65rem 0.72rem;
  border-radius: var(--radius-sm);
  background: ${({ theme }) => theme.colors.bgElevated};
  border: 1px solid ${({ theme }) => theme.colors.border};
  min-width: 0;

  .name {
    font-size: 0.73rem;
    color: ${({ theme }) => theme.colors.textMuted};
    font-weight: 600;
  }

  .val {
    font-size: clamp(0.92rem, 3.6vw, 1.05rem);
    font-weight: 700;
    margin-top: 0.15rem;
    overflow-wrap: anywhere;
  }
`;

export function AirQualityDashboard({ showTrend = true }) {
  const { t, i18n } = useTranslation();
  const { airQuality } = useWeather();

  if (!airQuality) {
    return (
      <GlassCard>
        <SectionTitle>
          <Wind size={18} /> {t('environment.aqi.title')}
        </SectionTitle>
        <SectionSubtitle>{t('environment.aqi.levels.unknown')}</SectionSubtitle>
      </GlassCard>
    );
  }

  const pollutants = [
    { key: 'PM2.5', value: airQuality.pollutants.pm25, unit: 'μg/m³' },
    { key: 'PM10', value: airQuality.pollutants.pm10, unit: 'μg/m³' },
    { key: 'O₃ (Ozone)', value: airQuality.pollutants.ozone, unit: 'μg/m³' },
    { key: 'NO₂', value: airQuality.pollutants.no2, unit: 'μg/m³' },
    { key: 'SO₂', value: airQuality.pollutants.so2, unit: 'μg/m³' },
    { key: 'CO', value: airQuality.pollutants.co, unit: 'μg/m³' },
    { key: 'Dust', value: airQuality.pollutants.dust, unit: 'μg/m³' },
    { key: 'AOD', value: airQuality.pollutants.aod, unit: '' },
  ];

  const pollenEntries = Object.entries(airQuality.pollen || {}).filter(
    ([, val]) => val !== null && val !== undefined && val > 0
  );

  const chartData = (airQuality.hourly || []).map((h) => ({
    label: formatLocalTime(h.time, i18n.language, airQuality.timezone),
    usAqi: h.usAqi ?? 0,
    euAqi: h.euAqi ?? 0,
  }));

  return (
    <GlassCard aria-label={t('environment.aqi.title')}>
      <SectionHeader>
        <div>
          <SectionTitle>
            <Activity size={18} aria-hidden="true" />
            {t('environment.aqi.title')}
          </SectionTitle>
          <SectionSubtitle>
            {airQuality.source} •{' '}
            {formatLocalTime(airQuality.time, i18n.language, airQuality.timezone)}
          </SectionSubtitle>
        </div>
      </SectionHeader>

      <AqiComparison>
        <IndexCard>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong>{t('environment.aqi.usAqi')}</strong>
            <Badge>{t(`environment.aqi.levels.${airQuality.usClassification.levelKey}`)}</Badge>
          </div>
          <div style={{ fontSize: '2.1rem', fontWeight: 800, marginTop: '0.25rem' }}>
            {airQuality.usAqi ?? '—'}
          </div>
          <ScaleBar>
            <ScaleThumb
              $pct={((airQuality.usAqi ?? 0) / 300) * 100}
              $color={airQuality.usClassification.color}
            />
          </ScaleBar>
          <div style={{ fontSize: '0.75rem', opacity: 0.72 }}>{t('environment.aqi.usNote')}</div>
        </IndexCard>

        <IndexCard>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong>{t('environment.aqi.euAqi')}</strong>
            <Badge>{t(`environment.aqi.levels.${airQuality.euClassification.levelKey}`)}</Badge>
          </div>
          <div style={{ fontSize: '2.1rem', fontWeight: 800, marginTop: '0.25rem' }}>
            {airQuality.euAqi ?? '—'}
          </div>
          <ScaleBar>
            <ScaleThumb
              $pct={((airQuality.euAqi ?? 0) / 120) * 100}
              $color={airQuality.euClassification.color}
            />
          </ScaleBar>
          <div style={{ fontSize: '0.75rem', opacity: 0.72 }}>{t('environment.aqi.euNote')}</div>
        </IndexCard>
      </AqiComparison>

      <PollutantsGrid>
        {pollutants.map((p) => (
          <PollutantItem key={p.key}>
            <div className="name">{p.key}</div>
            <div className="val">
              {formatNumber(p.value, i18n.language, 1)} {p.value !== null ? p.unit : ''}
            </div>
          </PollutantItem>
        ))}
      </PollutantsGrid>

      {showTrend && chartData.length > 1 && (
        <div style={{ marginTop: '1.1rem' }}>
          <div style={{ fontSize: '0.84rem', fontWeight: 700, marginBottom: '0.35rem' }}>
            {t('environment.aqi.hourlyTrend')} ({t('environment.aqi.usAqi')} vs{' '}
            {t('environment.aqi.euAqi')})
          </div>
          <SimpleLineChart data={chartData} valueKey="usAqi" secondaryKey="euAqi" />
        </div>
      )}

      <div style={{ marginTop: '1rem', fontSize: '0.82rem', opacity: 0.85 }}>
        <strong>{t('environment.aqi.pollenTitle')}: </strong>
        {pollenEntries.length > 0
          ? pollenEntries.map(([k, v]) => `${k}: ${v.toFixed(1)} grains/m³`).join(' • ')
          : t('environment.aqi.noPollen')}
      </div>
    </GlassCard>
  );
}
