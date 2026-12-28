import { useQueries, useQuery } from '@tanstack/react-query';
import { Bookmark, Globe2, Plane, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import styled from 'styled-components';
import { Badge, GlassCard, PillButton, SectionHeader, SectionSubtitle, SectionTitle } from '../components/common/GlassCard.jsx';
import { WeatherIcon } from '../components/common/WeatherIcon.jsx';
import { GlobalSearch } from '../components/search/GlobalSearch.jsx';
import { GLOBAL_HUB_CITIES } from '../constants/cities.js';
import { usePreferences } from '../context/PreferencesContext.jsx';
import { useWeather } from '../context/WeatherContext.jsx';
import { generateOutfitRecommendation } from '../features/recommendations/outfitEngine.js';
import { fetchAirQuality } from '../services/api/openMeteo/airQualityService.js';
import { fetchForecast } from '../services/api/openMeteo/forecastService.js';
import { queryKeys } from '../services/api/queryKeys.js';
import { normalizeAirQuality, normalizeForecast } from '../services/weatherNormalizer.js';
import { countryCodeToFlag, formatLocalDate } from '../utils/formatters.js';
import { formatPrecipitation, formatTemperature, formatWindSpeed } from '../utils/units.js';

const DateInput = styled.input`
  background: ${({ theme }) => theme.colors.bgElevated};
  color: ${({ theme }) => theme.colors.textPrimary};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: var(--radius-sm);
  padding: 0.45rem 0.7rem;
  font-size: 0.85rem;
  max-width: 100%;

  @media (max-width: 640px) {
    font-size: 16px;
  }
`;

const TableWrap = styled.div`
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  max-width: 100%;
`;

const CompareTable = styled.table`
  width: 100%;
  border-collapse: collapse;
  min-width: 680px;

  th,
  td {
    text-align: left;
    padding: 0.75rem 0.85rem;
    border-bottom: 1px solid ${({ theme }) => theme.colors.border};
    font-size: 0.88rem;
  }

  th {
    font-size: 0.75rem;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: ${({ theme }) => theme.colors.textMuted};
  }
`;

function isoOffset(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export function TravelPage() {
  const { t, i18n } = useTranslation();
  const {
    prefs,
    saveTravelDestination,
    removeTravelDestination,
    addComparisonCity,
    removeComparisonCity,
  } = usePreferences();
  const { location: originLocation, weather: originWeather } = useWeather();

  const [destination, setDestination] = useState(GLOBAL_HUB_CITIES[3]); // Tokyo default example destination
  const [startDate, setStartDate] = useState(() => isoOffset(1));
  const [endDate, setEndDate] = useState(() => isoOffset(5));

  const destQuery = useQuery({
    queryKey: queryKeys.forecast(destination.latitude, destination.longitude, 16),
    queryFn: async ({ signal }) => {
      const res = await fetchForecast({
        latitude: destination.latitude,
        longitude: destination.longitude,
        forecastDays: 16,
        signal,
      });
      return normalizeForecast(res.data, destination);
    },
    staleTime: 15 * 60 * 1000,
  });

  const destWeather = destQuery.data;

  const tripDays = useMemo(() => {
    if (!destWeather?.daily) return [];
    return destWeather.daily.filter((d) => d.date >= startDate && d.date <= endDate);
  }, [destWeather, startDate, endDate]);

  const packingSet = useMemo(() => {
    const itemsMap = new Map();
    tripDays.forEach((day) => {
      const rec = generateOutfitRecommendation(
        {
          temperature: (day.tempMax + day.tempMin) / 2,
          apparentTemperature: (day.apparentTempMax + day.apparentTempMin) / 2,
          tempMin: day.tempMin,
          tempMax: day.tempMax,
          windSpeed: day.windSpeedMax,
          windGusts: day.windGustsMax,
          precipitationProbability: day.precipitationProbabilityMax,
          precipitation: day.precipitationSum,
          snowfall: day.snowfallSum,
          uvIndex: day.uvIndexMax,
          weatherCode: day.weatherCode,
          isDay: true,
        },
        'travel'
      );
      rec.items.forEach((item) => itemsMap.set(item.id, item));
    });
    return [...itemsMap.values()];
  }, [tripDays]);

  // City comparison queries (weather + AQI)
  const compWeatherQueries = useQueries({
    queries: prefs.comparisonCities.map((city) => ({
      queryKey: queryKeys.forecast(city.latitude, city.longitude, 1),
      queryFn: async ({ signal }) => {
        const res = await fetchForecast({
          latitude: city.latitude,
          longitude: city.longitude,
          forecastDays: 1,
          signal,
        });
        return normalizeForecast(res.data, city);
      },
      staleTime: 10 * 60 * 1000,
    })),
  });

  const compAqiQueries = useQueries({
    queries: prefs.comparisonCities.map((city) => ({
      queryKey: queryKeys.airQuality(city.latitude, city.longitude),
      queryFn: async ({ signal }) => {
        const res = await fetchAirQuality({
          latitude: city.latitude,
          longitude: city.longitude,
          forecastDays: 1,
          signal,
        });
        return normalizeAirQuality(res.data);
      },
      staleTime: 15 * 60 * 1000,
    })),
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div>
        <h1 style={{ margin: '0 0 0.25rem', fontSize: 'clamp(1.32rem, 4.5vw, 1.65rem)' }}>{t('travel.title')}</h1>
        <p style={{ margin: 0, opacity: 0.78, fontSize: '0.92rem' }}>{t('travel.subtitle')}</p>
      </div>

      {/* TRAVEL PLANNER */}
      <GlassCard>
        <SectionHeader>
          <div>
            <SectionTitle>
              <Plane size={18} color="#38bdf8" />
              {t('travel.plannerTitle')}
            </SectionTitle>
            <SectionSubtitle>{t('travel.rangeNote')}</SectionSubtitle>
          </div>

          <PillButton type="button" $size="sm" $active onClick={() => saveTravelDestination(destination)}>
            <Bookmark size={14} /> {t('travel.saveDestination')}
          </PillButton>
        </SectionHeader>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center', marginBottom: '1rem' }}>
          <div style={{ flex: '1 1 280px' }}>
            <GlobalSearch
              onSelectOverride={(loc) => setDestination(loc)}
              placeholderOverride={`${t('travel.destination')}: ${destination.name}`}
            />
          </div>
          <label style={{ fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            {t('travel.startDate')}
            <DateInput
              type="date"
              value={startDate}
              min={isoOffset(0)}
              max={isoOffset(15)}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </label>
          <label style={{ fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            {t('travel.endDate')}
            <DateInput
              type="date"
              value={endDate}
              min={startDate}
              max={isoOffset(15)}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </label>
        </div>

        {/* Origin vs Destination snapshot */}
        {destWeather && originWeather && (
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '1rem',
              padding: '0.85rem 1rem',
              borderRadius: 'var(--radius-md)',
              background: 'var(--bg-elevated)',
              border: '1px solid var(--border-color)',
              marginBottom: '1rem',
            }}
          >
            <div>
              <div style={{ fontSize: '0.75rem', opacity: 0.7 }}>{originLocation.name}</div>
              <strong>
                {formatTemperature(originWeather.current.temperature, prefs.units.temperature)} •{' '}
                {t(`weather.conditions.${originWeather.current.conditionKey}`)}
              </strong>
            </div>
            <span style={{ alignSelf: 'center', opacity: 0.5 }}>→</span>
            <div>
              <div style={{ fontSize: '0.75rem', opacity: 0.7 }}>
                {countryCodeToFlag(destination.countryCode)} {destination.name}
              </div>
              <strong>
                {formatTemperature(destWeather.current.temperature, prefs.units.temperature)} •{' '}
                {t(`weather.conditions.${destWeather.current.conditionKey}`)}
              </strong>
            </div>
          </div>
        )}

        {tripDays.length === 0 ? (
          <p style={{ opacity: 0.8 }}>{t('travel.noTripForecast')}</p>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '0.75rem' }}>
            {tripDays.map((day) => (
              <div
                key={day.date}
                style={{
                  padding: '0.85rem',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--bg-elevated)',
                  border: '1px solid var(--border-color)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong>{formatLocalDate(day.date, i18n.language, destWeather?.location?.timezone)}</strong>
                  <WeatherIcon icon={day.icon} isDay size={22} />
                </div>
                <div style={{ fontSize: '0.85rem', marginTop: 4 }}>
                  {formatTemperature(day.tempMin, prefs.units.temperature)} /{' '}
                  <strong>{formatTemperature(day.tempMax, prefs.units.temperature)}</strong>
                </div>
                <div style={{ fontSize: '0.78rem', opacity: 0.8, marginTop: 4 }}>
                  {t(`weather.conditions.${day.conditionKey}`)} • {day.precipitationProbabilityMax ?? 0}%
                </div>
              </div>
            ))}
          </div>
        )}

        {packingSet.length > 0 && (
          <div style={{ marginTop: '1rem' }}>
            <strong style={{ fontSize: '0.9rem' }}>{t('travel.packingList')}:</strong>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', marginTop: '0.5rem' }}>
              {packingSet.map((item) => (
                <Badge key={item.id}>{t(item.itemKey)}</Badge>
              ))}
            </div>
          </div>
        )}

        {prefs.savedTravelDestinations.length > 0 && (
          <div style={{ marginTop: '1rem' }}>
            <strong style={{ fontSize: '0.86rem' }}>{t('travel.savedDestinations')}:</strong>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', marginTop: '0.4rem' }}>
              {prefs.savedTravelDestinations.map((saved) => (
                <PillButton
                  key={saved.id}
                  type="button"
                  $size="sm"
                  onClick={() => setDestination(saved)}
                >
                  {countryCodeToFlag(saved.countryCode)} {saved.name}
                  <span
                    role="button"
                    tabIndex={0}
                    aria-label={t('travel.removeCity')}
                    onClick={(e) => {
                      e.stopPropagation();
                      removeTravelDestination(saved.id);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.stopPropagation();
                        removeTravelDestination(saved.id);
                      }
                    }}
                  >
                    <Trash2 size={12} />
                  </span>
                </PillButton>
              ))}
            </div>
          </div>
        )}
      </GlassCard>

      {/* WORLD CITY COMPARISON */}
      <GlassCard>
        <SectionHeader>
          <SectionTitle>
            <Globe2 size={18} color="#a855f7" />
            {t('travel.comparisonTitle')}
          </SectionTitle>
          <div style={{ flex: '1 1 240px', maxWidth: 320, width: '100%' }}>
            <GlobalSearch
              onSelectOverride={(city) => addComparisonCity(city)}
              placeholderOverride={t('travel.addCity')}
            />
          </div>
        </SectionHeader>

        <TableWrap>
          <CompareTable>
            <thead>
              <tr>
                <th>City</th>
                <th>{t('weather.conditions.clearSky')}</th>
                <th>Temp</th>
                <th>{t('weather.feelsLike')}</th>
                <th>{t('weather.humidity')}</th>
                <th>{t('weather.wind')}</th>
                <th>{t('weather.precipitation')}</th>
                <th>{t('environment.aqi.usAqi')}</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {prefs.comparisonCities.map((city, idx) => {
                const w = compWeatherQueries[idx]?.data;
                const aqi = compAqiQueries[idx]?.data;
                return (
                  <tr key={city.id}>
                    <td>
                      <strong>
                        {countryCodeToFlag(city.countryCode)} {city.name}
                      </strong>
                    </td>
                    <td>
                      {w ? (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                          <WeatherIcon icon={w.current.icon} isDay={w.current.isDay} size={18} />
                          {t(`weather.conditions.${w.current.conditionKey}`)}
                        </span>
                      ) : (
                        '…'
                      )}
                    </td>
                    <td>
                      <strong>{w ? formatTemperature(w.current.temperature, prefs.units.temperature) : '—'}</strong>
                    </td>
                    <td>{w ? formatTemperature(w.current.apparentTemperature, prefs.units.temperature) : '—'}</td>
                    <td>{w ? `${Math.round(w.current.humidity)}%` : '—'}</td>
                    <td>{w ? formatWindSpeed(w.current.windSpeed, prefs.units.wind) : '—'}</td>
                    <td>{w ? formatPrecipitation(w.current.precipitation, prefs.units.precipitation) : '—'}</td>
                    <td>{aqi?.usAqi ?? '—'}</td>
                    <td>
                      <PillButton
                        type="button"
                        $size="sm"
                        onClick={() => removeComparisonCity(city.id)}
                        aria-label={t('travel.removeCity')}
                      >
                        <Trash2 size={13} />
                      </PillButton>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </CompareTable>
        </TableWrap>
      </GlassCard>
    </div>
  );
}
