import { lazy, Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { GlassCard } from '../components/common/GlassCard.jsx';
import { Layout } from '../components/layout/Layout.jsx';

const DashboardPage = lazy(() =>
  import('../pages/DashboardPage.jsx').then((m) => ({ default: m.DashboardPage }))
);
const ExplorerPage = lazy(() =>
  import('../pages/ExplorerPage.jsx').then((m) => ({ default: m.ExplorerPage }))
);
const WardrobePage = lazy(() =>
  import('../pages/WardrobePage.jsx').then((m) => ({ default: m.WardrobePage }))
);
const EnvironmentPage = lazy(() =>
  import('../pages/EnvironmentPage.jsx').then((m) => ({ default: m.EnvironmentPage }))
);
const TravelPage = lazy(() =>
  import('../pages/TravelPage.jsx').then((m) => ({ default: m.TravelPage }))
);
const SettingsPage = lazy(() =>
  import('../pages/SettingsPage.jsx').then((m) => ({ default: m.SettingsPage }))
);

function RouteFallback() {
  const { t } = useTranslation();
  return (
    <GlassCard style={{ minHeight: 240, display: 'grid', placeItems: 'center' }}>
      <span>{t('status.loadingWeather')}</span>
    </GlassCard>
  );
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <Layout>
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/explorer" element={<ExplorerPage />} />
            <Route path="/wardrobe" element={<WardrobePage />} />
            <Route path="/environment" element={<EnvironmentPage />} />
            <Route path="/travel" element={<TravelPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </Layout>
    </BrowserRouter>
  );
}
