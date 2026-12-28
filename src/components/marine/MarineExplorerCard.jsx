import { useQuery } from '@tanstack/react-query';
import { Waves } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import styled from 'styled-components';
import { GLOBAL_HUB_CITIES } from '../../constants/cities.js';
import { usePreferences } from '../../context/PreferencesContext.jsx';
import { useWeather } from '../../context/WeatherContext.jsx';
import { fetchMarineWeather } from '../../services/api/openMeteo/marineService.js';
import { queryKeys } from '../../services/api/queryKeys.js';
import { normalizeMarineData } from '../../services/weatherNormalizer.js';
import { formatTemperature, getCompassDirection } from '../../utils/units.js';
import { GlassCard, PillButton, SectionHeader, SectionSubtitle, SectionTitle } from '../common/GlassCard.jsx';

const MetricGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 0.75rem;
`;

const Tile = styled.div`
  padding: 0.85rem 1rem;
  border-radius: var(--radius-md);
  background: ${({ theme }) => theme.colors.bgElevated};
  border: 1px solid ${({ theme }) => theme.colors.border};
`;

export function MarineExplorerCard() {
  const { t } = useTranslation();
  const { prefs } = usePreferences();
  const { location, selectLocation } = useWeather();

  const marineQuery = useQuery({
    queryKey: queryKeys.marine(location.latitude, location.longitude),
    queryFn: async ({ signal }) => {
      const res = await fetchMarineWeather({
        latitude: location.latitude,
        longitude: location.longitude,
        signal,
      });
      return normalizeMarineData(res.data);
    },
    staleTime: 20 * 60 * 1000,
    retry: 0,
  });

  const coastalHubs = GLOBAL_HUB_CITIES.filter((c) => c.coastal).slice(0, 4);
  const marine = marineQuery.data;

  return (
    <GlassCard>
      <SectionHeader>
        <div>
          <SectionTitle>
            <Waves size={18} color="#38bdf8" />
            {t('environment.marine.title')}
          </SectionTitle>
          <SectionSubtitle>
            {location.name} ({location.latitude.toFixed(2)}, {location.longitude.toFixed(2)})
          </SectionSubtitle>
        </div>
      </SectionHeader>

      {marineQuery.isLoading && <p>{t('status.loadingWeather')}</p>}

      {!marineQuery.isLoading && (!marine || !marine.available) && (
        <div>
          <p style={{ marginTop: 0, fontSize: '0.88rem', opacity: 0.88 }}>
            {t('environment.marine.inlandNotice')}
          </p>
          <div style={{ fontSize: '0.82rem', opacity: 0.75, marginBottom: '0.6rem' }}>
            {t('environment.marine.tryCoastal')}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
            {coastalHubs.map((hub) => (
              <PillButton key={hub.id} type="button" $size="sm" onClick={() => selectLocation(hub)}>
                {hub.name}
              </PillButton>
            ))}
          </div>
        </div>
      )}

      {marine?.available && (
        <MetricGrid>
          <Tile>
            <div style={{ fontSize: '0.76rem', opacity: 0.72 }}>{t('environment.marine.waveHeight')}</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800 }}>
              {marine.current.waveHeight !== null ? `${marine.current.waveHeight.toFixed(2)} m` : '—'}
            </div>
          </Tile>
          <Tile>
            <div style={{ fontSize: '0.76rem', opacity: 0.72 }}>{t('environment.marine.waveDirection')}</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800 }}>
              {marine.current.waveDirection !== null
                ? `${Math.round(marine.current.waveDirection)}° (${getCompassDirection(
                    marine.current.waveDirection
                  )})`
                : '—'}
            </div>
          </Tile>
          <Tile>
            <div style={{ fontSize: '0.76rem', opacity: 0.72 }}>{t('environment.marine.wavePeriod')}</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800 }}>
              {marine.current.wavePeriod !== null ? `${marine.current.wavePeriod.toFixed(1)} s` : '—'}
            </div>
          </Tile>
          <Tile>
            <div style={{ fontSize: '0.76rem', opacity: 0.72 }}>{t('environment.marine.seaTemp')}</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800 }}>
              {formatTemperature(marine.current.seaSurfaceTemperature, prefs.units.temperature, 1)}
            </div>
          </Tile>
        </MetricGrid>
      )}
    </GlassCard>
  );
}
