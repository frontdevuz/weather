import { Compass, LocateFixed } from 'lucide-react';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import styled from 'styled-components';
import { GLOBAL_HUB_CITIES } from '../../constants/cities.js';
import { useWeather } from '../../context/WeatherContext.jsx';
import { countryCodeToFlag } from '../../utils/formatters.js';

const BarWrap = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  overflow-x: auto;
  padding: 0.15rem 0 0.35rem;
  scrollbar-width: none;
  -webkit-overflow-scrolling: touch;

  &::-webkit-scrollbar {
    display: none;
  }
`;

const LabelChip = styled.span`
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.74rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: ${({ theme }) => theme.colors.textMuted};
  padding-right: 0.2rem;

  @media (max-width: 520px) {
    display: none;
  }
`;

const CityChip = styled.button`
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.42rem 0.82rem;
  border-radius: 999px;
  font-size: 0.81rem;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  border: 1px solid
    ${({ $active, theme }) => ($active ? theme.colors.accentBlue : theme.colors.border)};
  background: ${({ $active, theme }) =>
    $active
      ? 'linear-gradient(135deg, rgba(56, 189, 248, 0.26), rgba(168, 85, 247, 0.22))'
      : theme.colors.bgGlass};
  color: ${({ theme }) => theme.colors.textPrimary};
  transition: transform 0.15s ease, border-color 0.15s ease, background-color 0.15s ease;

  &:hover {
    transform: translateY(-1px);
    border-color: ${({ theme }) => theme.colors.accentBlue};
  }
`;

const QUICK_IDS = [
  'tashkent-uz',
  'samarkand-uz',
  'bukhara-uz',
  'london-gb',
  'new-york-us',
  'tokyo-jp',
  'dubai-ae',
  'paris-fr',
  'moscow-ru',
  'singapore-sg',
  'sydney-au',
];

export function QuickCitiesBar() {
  const { t } = useTranslation();
  const { location, selectLocation, detectCurrentLocation, geoState } = useWeather();

  const cities = useMemo(() => {
    const byId = new Map(GLOBAL_HUB_CITIES.map((c) => [c.id, c]));
    return QUICK_IDS.map((id) => byId.get(id)).filter(Boolean);
  }, []);

  return (
    <BarWrap aria-label={t('weather.quickCities')}>
      <LabelChip>
        <Compass size={13} aria-hidden="true" />
        {t('weather.quickCities')}
      </LabelChip>

      <CityChip
        type="button"
        $active={Boolean(location?.isCurrentLocation)}
        onClick={() => detectCurrentLocation({ silent: false })}
        disabled={geoState.loading}
      >
        <LocateFixed size={13} className={geoState.loading ? 'spin' : ''} aria-hidden="true" />
        {geoState.loading ? t('geolocation.detecting') : t('geolocation.myLocation')}
      </CityChip>

      {cities.map((city) => {
        const isActive =
          !location?.isCurrentLocation &&
          Math.abs((location?.latitude ?? 0) - city.latitude) < 0.05 &&
          Math.abs((location?.longitude ?? 0) - city.longitude) < 0.05;
        return (
          <CityChip
            key={city.id}
            type="button"
            $active={isActive}
            onClick={() => selectLocation(city)}
          >
            <span aria-hidden="true">{countryCodeToFlag(city.countryCode)}</span>
            <span>{city.name}</span>
          </CityChip>
        );
      })}
    </BarWrap>
  );
}
