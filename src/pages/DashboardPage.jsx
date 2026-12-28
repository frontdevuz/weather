import { RefreshCw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import styled from 'styled-components';
import { AirQualityDashboard } from '../components/air-quality/AirQualityDashboard.jsx';
import { AlertsBanner } from '../components/alerts/AlertsBanner.jsx';
import { GlassCard, PillButton } from '../components/common/GlassCard.jsx';
import { DailyEssentialsCard } from '../components/essentials/DailyEssentialsCard.jsx';
import { DailyForecastList } from '../components/forecast/DailyForecastList.jsx';
import { HourlyForecastStrip } from '../components/forecast/HourlyForecastStrip.jsx';
import { SmartOutfitCard } from '../components/outfit/SmartOutfitCard.jsx';
import { HeroWeatherCard } from '../components/weather/HeroWeatherCard.jsx';
import { QuickCitiesBar } from '../components/weather/QuickCitiesBar.jsx';
import { WeatherMetricsGrid } from '../components/weather/WeatherMetricsGrid.jsx';
import { useWeather } from '../context/WeatherContext.jsx';

const Stack = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
`;

const SplitGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 1.25rem;

  @media (min-width: 1040px) {
    grid-template-columns: 1.45fr 1fr;
    align-items: start;
  }
`;

export function DashboardPage() {
  const { t } = useTranslation();
  const { weather, isLoading, isError, error, refetch } = useWeather();

  if (isLoading && !weather) {
    return (
      <Stack>
        <GlassCard style={{ minHeight: 280, display: 'grid', placeItems: 'center' }}>
          <div style={{ textAlign: 'center' }}>
            <RefreshCw size={28} />
            <p>{t('status.loadingWeather')}</p>
          </div>
        </GlassCard>
      </Stack>
    );
  }

  if (isError && !weather) {
    return (
      <Stack>
        <GlassCard role="alert">
          <h2 style={{ marginTop: 0 }}>{t('weather.errorTitle')}</h2>
          <p>{error?.message || t('weather.errorDesc')}</p>
          <PillButton type="button" onClick={() => refetch()}>
            <RefreshCw size={15} /> {t('weather.retry')}
          </PillButton>
        </GlassCard>
      </Stack>
    );
  }

  return (
    <Stack>
      <HeroWeatherCard />
      <QuickCitiesBar />
      <AlertsBanner />
      <WeatherMetricsGrid />
      <HourlyForecastStrip />

      <SplitGrid>
        <SmartOutfitCard compact />
        <DailyEssentialsCard />
      </SplitGrid>

      <SplitGrid>
        <DailyForecastList />
        <AirQualityDashboard showTrend={false} />
      </SplitGrid>
    </Stack>
  );
}
