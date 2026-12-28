import { Sun, Sunrise, Sunset } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import styled from 'styled-components';
import { useWeather } from '../../context/WeatherContext.jsx';
import { formatDurationSeconds, formatLocalTime } from '../../utils/formatters.js';
import { Badge, GlassCard, SectionHeader, SectionTitle } from '../common/GlassCard.jsx';

const Row = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 0.75rem;
  margin-bottom: 0.9rem;
`;

const Box = styled.div`
  padding: 0.8rem 0.95rem;
  border-radius: var(--radius-md);
  background: ${({ theme }) => theme.colors.bgElevated};
  border: 1px solid ${({ theme }) => theme.colors.border};
`;

export function UvIntelligenceCard() {
  const { t, i18n } = useTranslation();
  const { weather } = useWeather();

  const current = weather?.current;
  const tz = weather?.location?.timezone;
  if (!current) return null;

  const uv = Number(current.uvIndex ?? 0);
  let levelKey = 'low';
  let adviceKey = 'adviceLow';
  let tone = 'success';

  if (uv >= 11) {
    levelKey = 'extreme';
    adviceKey = 'adviceExtreme';
    tone = 'danger';
  } else if (uv >= 8) {
    levelKey = 'veryHigh';
    adviceKey = 'adviceExtreme';
    tone = 'danger';
  } else if (uv >= 6) {
    levelKey = 'high';
    adviceKey = 'adviceHigh';
    tone = 'warn';
  } else if (uv >= 3) {
    levelKey = 'moderate';
    adviceKey = 'adviceModerate';
    tone = 'purple';
  }

  return (
    <GlassCard>
      <SectionHeader>
        <SectionTitle>
          <Sun size={18} color="#fbbf24" />
          {t('environment.uv.title')}
        </SectionTitle>
        <Badge $tone={tone}>{t(`environment.uv.${levelKey}`)}</Badge>
      </SectionHeader>

      <Row>
        <Box>
          <div style={{ fontSize: '0.76rem', opacity: 0.7 }}>{t('weather.uvIndex')}</div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800 }}>
            {current.uvIndex !== null ? uv.toFixed(1) : '—'}
          </div>
        </Box>
        <Box>
          <div style={{ fontSize: '0.76rem', opacity: 0.7 }}>
            <Sunrise size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
            {t('weather.sunrise')}
          </div>
          <div style={{ fontSize: '1.25rem', fontWeight: 700, marginTop: 4 }}>
            {formatLocalTime(current.sunrise, i18n.language, tz)}
          </div>
        </Box>
        <Box>
          <div style={{ fontSize: '0.76rem', opacity: 0.7 }}>
            <Sunset size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
            {t('weather.sunset')}
          </div>
          <div style={{ fontSize: '1.25rem', fontWeight: 700, marginTop: 4 }}>
            {formatLocalTime(current.sunset, i18n.language, tz)}
          </div>
        </Box>
        <Box>
          <div style={{ fontSize: '0.76rem', opacity: 0.7 }}>{t('weather.daylight')}</div>
          <div style={{ fontSize: '1.25rem', fontWeight: 700, marginTop: 4 }}>
            {formatDurationSeconds(current.daylightDuration)}
          </div>
        </Box>
      </Row>

      <p style={{ margin: 0, fontSize: '0.88rem', opacity: 0.9 }}>{t(`environment.uv.${adviceKey}`)}</p>
    </GlassCard>
  );
}
