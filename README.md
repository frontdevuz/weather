# WEATHERLY — Global 3D Weather Intelligence Ecosystem

> **"Feel the Weather. Dress Smarter."**  
> *"Know the weather. Experience the world. Dress with confidence."*

WEATHERLY is a multilingual (English, Uzbek, Russian), responsive, PWA-ready 3D weather intelligence platform built with React 19, Vite, Three.js (`@react-three/fiber` & `@react-three/drei`), MapLibre GL JS, TanStack Query, Styled Components, LESS, Framer Motion, and the Open-Meteo API suite.

---

## Core Capabilities

1. **Live Global Weather & Forecasts**: Worldwide geocoding search with duplicate city disambiguation, browser geolocation with reverse geocoding, current conditions, 24-hour interactive timeline, and 7-day / 16-day forecasts.
2. **Cinematic 3D Weather Engine**: Custom GLSL atmospheric sky shader, instanced precipitation particles, volumetric cloud formations, sun/moon/starfield, lightning flashes with optional synthesized Web Audio thunder, adaptive quality presets, reduced-motion support, and graceful WebGL fallback.
3. **Interactive 3D Earth Globe & MapLibre Weather Map**: Rotatable 3D Earth with procedural license-free continents, real-time solar day/night lighting, Fresnel atmospheric glow, live hub city markers, click-anywhere coordinate selection, and MapLibre GL JS multi-layer explorer.
4. **Smart Outfit Advisor, 3D Virtual Wardrobe & Daily Essentials**: Deterministic multi-factor clothing rules engine across 6 styles (`Casual`, `Formal`, `Sport`, `Travel`, `Outdoor`, `Minimalist`), 3D mannequin preview, curated vector catalog, outfit saving, and persistent daily carry checklist.
5. **Environmental Intelligence**: Separate US AQI & European AQI scales with pollutant breakdowns and pollen levels, UV & Sun Intelligence, coastal-only Marine Explorer, GloFAS River Discharge Monitor (with hydrological disclaimer), Historical Weather Archive Explorer, Long-Term Climate Projections (`EC-Earth3P-HR`), and configurable threshold advisories + optional GDACS/official alert feeds.
6. **Travel Planner & World City Comparison**: 16-day destination forecast planner, origin vs destination comparison, day-by-day packing recommendations, and multi-city side-by-side comparison table.
7. **Multilingual, Themeable & Offline-Ready**: Full English, Uzbek, and Russian translations (`i18next`), Dark/Light/System theme modes, Metric/Imperial/Custom unit conversions, IndexedDB + Service Worker offline caching with explicit stale-data indicators.

---

## Project Architecture

```text
src/
├── app/               # App root, Providers (Query, i18n, Theme, Weather), Lazy Router
├── components/        # Modular UI (air-quality, alerts, charts, common, essentials,
│                      # forecast, layout, maps, marine, flood, outfit, search, wardrobe, weather)
├── constants/         # WMO weather code mappings, scene resolvers, global hub coordinates
├── context/           # PreferencesContext (LocalStorage) & WeatherContext (live telemetry)
├── features/          # i18next setup & deterministic Smart Outfit / Essentials engine
├── hooks/             # useDebounce, useWebGLSupport, usePrefersReducedMotion
├── locales/           # Complete en / uz / ru translation dictionaries
├── pages/             # Dashboard, Explorer, Wardrobe, Environment, Travel, Settings
├── services/          # API client (dedup, AbortController, retry, IndexedDB cache),
│                      # Open-Meteo services, optional providers, weatherNormalizer
├── styles/            # Styled-components themes, GlobalStyles, LESS mixins & variables
├── tests/             # Vitest unit/integration tests + Playwright E2E suite
├── three/             # 3D weather scenes, GLSL shaders, instanced particles, 3D Earth globe
└── utils/             # Unit converters, locale formatters, coordinate/input validators
```

---

## Installation & Development

### Prerequisites
- Node.js 20+ (tested on Node 24)
- npm 10+

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment variables (optional)
Copy `.env.example` to `.env.local` if you want to enable optional providers:
```bash
cp .env.example .env.local
```
Core Open-Meteo features require **no API key**.

### 3. Run development server
```bash
npm run dev
```

### 4. Run automated tests
```bash
# Unit & integration tests (Vitest + React Testing Library)
npm test

# End-to-end tests (Playwright — install browser binaries once via `npx playwright install`)
npm run test:e2e
```

### 5. Production build & preview
```bash
npm run build
npm run preview
```

---

## Deployment (Vercel)

1. Push the repository to GitHub / GitLab / Bitbucket.
2. Import the project in **Vercel** (`Framework Preset: Vite`, `Build Command: npm run build`, `Output Directory: dist`).
3. `vercel.json` is preconfigured with SPA route rewrites, security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`), and Service Worker cache headers.
4. Set any optional `VITE_*` environment variables in Vercel Project Settings. **Never** place secret/paid API keys directly in client-side `VITE_*` variables in production—use a serverless proxy (`VITE_ALERTS_PROXY_URL` / `VITE_WEATHER_LAYER_PROXY_URL`).

---

## API Providers & Documentation

- **Open-Meteo Weather Forecast API**: `https://api.open-meteo.com/v1/forecast`
- **Open-Meteo Geocoding API**: `https://geocoding-api.open-meteo.com/v1/search`
- **Open-Meteo Air Quality API**: `https://air-quality-api.open-meteo.com/v1/air-quality`
- **Open-Meteo Marine API**: `https://marine-api.open-meteo.com/v1/marine`
- **Open-Meteo Flood API (GloFAS)**: `https://flood-api.open-meteo.com/v1/flood`
- **Open-Meteo Historical Archive API**: `https://archive-api.open-meteo.com/v1/archive`
- **Open-Meteo Elevation API**: `https://api.open-meteo.com/v1/elevation`
- **Open-Meteo Climate API**: `https://climate-api.open-meteo.com/v1/climate`
- **Reverse Geocoding**: OpenStreetMap Nominatim (`https://nominatim.openstreetmap.org/reverse`, configurable via `VITE_REVERSE_GEOCODE_URL`)
- **Optional OpenWeather Adapter**: Disabled by default; enable via `VITE_OPENWEATHER_ENABLED=true` and `VITE_OPENWEATHER_API_KEY` (obtain key at `https://openweathermap.org/api`).
- **Optional Weather Radar Tiles**: Configure `VITE_RADAR_TILE_URL` with a licensed tile template (`{z}/{x}/{y}`).

---

## Known Limitations & Licensing

- **Radar Raster Overlays**: Open-Meteo does not provide weather radar tile streams. When `VITE_RADAR_TILE_URL` is unconfigured, the Radar layer displays an explicit unavailable notice instead of fabricated imagery.
- **Official Severe Weather Alerts**: Official national meteorological warnings vary by country and require configuring `VITE_ALERTS_PROXY_URL` for regional CAP feeds. Client-side threshold advisories and GDACS disaster feeds are labeled transparently.
- **Flood Discharge Data**: GloFAS river discharge (`m³/s`) represents gridded hydrological estimates and is not an official local flood warning.
- **Marine Data**: Marine metrics are hidden with an inland notice for non-coastal coordinates.
- **Historical & Climate APIs**: Subject to Open-Meteo plan availability and rate limits; climate projections represent long-term statistical trends, not daily weather forecasts.
- **Map & Telemetry Attribution**: Weather data © Open-Meteo (CC BY 4.0 for non-commercial / check Open-Meteo terms for commercial usage). Base map tiles © OpenStreetMap contributors.

---

## Author

Created and maintained by **Izzatillo Davlatov**  
GitHub: [https://github.com/frontdevuz/weather](https://github.com/frontdevuz/weather)
