import { QueryClient } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppProviders } from '../../app/providers.jsx';
import { Layout } from '../../components/layout/Layout.jsx';
import i18n from '../../features/internationalization/i18n.js';
import { DashboardPage } from '../../pages/DashboardPage.jsx';
import { clearMemoryCache } from '../../services/api/requestCache.js';

const MOCK_FORECAST = {
  latitude: 41.3,
  longitude: 69.24,
  timezone: 'Asia/Tashkent',
  elevation: 455,
  current: {
    time: '2026-06-01T12:00',
    temperature_2m: 26.5,
    apparent_temperature: 25.8,
    relative_humidity_2m: 38,
    is_day: 1,
    precipitation: 0,
    rain: 0,
    showers: 0,
    snowfall: 0,
    weather_code: 0,
    cloud_cover: 10,
    pressure_msl: 1014,
    surface_pressure: 961,
    wind_speed_10m: 12,
    wind_direction_10m: 180,
    wind_gusts_10m: 19,
  },
  hourly: {
    time: ['2026-06-01T12:00', '2026-06-01T13:00', '2026-06-01T14:00'],
    temperature_2m: [26.5, 27.5, 28.1],
    apparent_temperature: [25.8, 26.4, 27.0],
    relative_humidity_2m: [38, 36, 34],
    dew_point_2m: [11, 11, 11],
    precipitation_probability: [0, 0, 5],
    precipitation: [0, 0, 0],
    weather_code: [0, 0, 1],
    visibility: [24000, 24000, 24000],
    wind_speed_10m: [12, 13, 14],
    uv_index: [6.5, 7.1, 6.8],
    is_day: [1, 1, 1],
  },
  daily: {
    time: ['2026-06-01', '2026-06-02'],
    weather_code: [0, 2],
    temperature_2m_max: [30, 29],
    temperature_2m_min: [17, 16],
    sunrise: ['2026-06-01T04:55', '2026-06-02T04:55'],
    sunset: ['2026-06-01T19:45', '2026-06-02T19:46'],
    daylight_duration: [53400, 53460],
    uv_index_max: [7.5, 7.0],
    precipitation_sum: [0, 0.2],
    precipitation_probability_max: [5, 20],
    wind_speed_10m_max: [18, 22],
    wind_gusts_10m_max: [26, 30],
  },
};

const MOCK_AQI = {
  timezone: 'Asia/Tashkent',
  current: { time: '2026-06-01T12:00', us_aqi: 44, european_aqi: 28, pm2_5: 10.4, pm10: 18.2 },
  hourly: {
    time: ['2026-06-01T12:00'],
    us_aqi: [44],
    european_aqi: [28],
    pm2_5: [10.4],
    pm10: [18.2],
  },
};

describe('WEATHERLY Dashboard & Multilingual Integration', () => {
  beforeEach(() => {
    localStorage.clear();
    clearMemoryCache();
    i18n.changeLanguage('en');

    vi.stubGlobal(
      'fetch',
      vi.fn(async (url) => {
        const str = String(url);
        if (str.includes('air-quality')) {
          return { ok: true, headers: new Headers(), json: async () => MOCK_AQI };
        }
        if (str.includes('elevation')) {
          return { ok: true, headers: new Headers(), json: async () => ({ elevation: [455] }) };
        }
        return { ok: true, headers: new Headers(), json: async () => MOCK_FORECAST };
      })
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  function renderDashboard() {
    const qc = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    return render(
      <MemoryRouter>
        <AppProviders queryClientOverride={qc}>
          <Layout>
            <DashboardPage />
          </Layout>
        </AppProviders>
      </MemoryRouter>
    );
  }

  it('renders live weather telemetry, WebGL fallback, outfit advisor, and switches C/F and languages', async () => {
    renderDashboard();

    // City name and normalized temperature appear
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Tashkent/i })).toBeInTheDocument();
    });
    expect(screen.getAllByText('27°C').length).toBeGreaterThan(0);

    // Smart outfit advisor & daily essentials render
    expect(screen.getByText(/Smart Outfit Advisor/i)).toBeInTheDocument();
    expect(screen.getByText(/Daily Carry Essentials/i)).toBeInTheDocument();

    // WebGL is unavailable in jsdom -> lazy WeatherSceneCanvas resolves and renders fallback notice
    expect(await screen.findByText(/WebGL is unavailable/i, {}, { timeout: 4500 })).toBeInTheDocument();

    // Switch Celsius -> Fahrenheit via navbar control
    const unitBtn = screen.getByRole('button', { name: /Temperature/i });
    fireEvent.click(unitBtn);
    await waitFor(() => {
      expect(screen.getAllByText('80°F').length).toBeGreaterThan(0);
    });

    // Switch language to Uzbek and Russian
    const langSelect = screen.getByRole('combobox', { name: /Language/i });
    fireEvent.change(langSelect, { target: { value: 'uz' } });
    await waitFor(() => {
      expect(screen.getByText(/Aqlli Kiyim Maslahatchisi/i)).toBeInTheDocument();
    });

    fireEvent.change(langSelect, { target: { value: 'ru' } });
    await waitFor(() => {
      expect(screen.getByText(/Умный гид по одежде/i)).toBeInTheDocument();
    });
  }, 15000);
});
