import { useQuery } from '@tanstack/react-query';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { reverseGeocode } from '../services/api/openMeteo/geocodingService.js';
import { evaluateThresholdAdvisories } from '../services/api/providers/alertProvider.js';
import { fetchUnifiedWeatherBundle } from '../services/api/providers/weatherProvider.js';
import { queryKeys } from '../services/api/queryKeys.js';
import { usePreferences } from './PreferencesContext.jsx';

const WeatherContext = createContext(null);
const GEO_AUTO_KEY = 'weatherly_geo_auto_prompted_v1';

export function WeatherProvider({ children }) {
  const { i18n, t } = useTranslation();
  const { prefs, setActiveLocation, addRecentSearch } = usePreferences();
  const [forecastDays, setForecastDays] = useState(7);
  const [isOnline, setIsOnline] = useState(() => (typeof navigator !== 'undefined' ? navigator.onLine : true));
  const [geoState, setGeoState] = useState({ loading: false, error: null });
  const [swUpdateAvailable, setSwUpdateAvailable] = useState(false);
  const geoAutoAttemptedRef = useRef(false);
  const forceRefreshRef = useRef(false);

  const location = prefs.activeLocation;

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);

    const onSwUpdate = () => setSwUpdateAvailable(true);
    window.addEventListener('weatherly-sw-update', onSwUpdate);

    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('weatherly-sw-update', onSwUpdate);
    };
  }, []);

  const weatherQuery = useQuery({
    queryKey: queryKeys.forecast(location.latitude, location.longitude, forecastDays),
    queryFn: ({ signal }) => {
      const forceRefresh = forceRefreshRef.current;
      forceRefreshRef.current = false;
      return fetchUnifiedWeatherBundle({
        location,
        forecastDays,
        signal,
        forceRefresh,
      });
    },
    staleTime: 60 * 1000,
    gcTime: 60 * 60 * 1000,
    refetchInterval: 2 * 60 * 1000,
    refetchIntervalInBackground: false,
    refetchOnReconnect: true,
    refetchOnWindowFocus: true,
    retry: 1,
  });

  const { refetch: rawRefetch } = weatherQuery;

  const refetchLive = useCallback(() => {
    forceRefreshRef.current = true;
    return rawRefetch();
  }, [rawRefetch]);

  // Refresh immediately when user returns to the tab/app on mobile or desktop
  useEffect(() => {
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible' && navigator.onLine) {
        const fetchedAt = weatherQuery.data?.meta?.fetchedAt;
        const ageMs = fetchedAt ? Date.now() - Date.parse(fetchedAt) : Infinity;
        if (ageMs > 60 * 1000) {
          rawRefetch();
        }
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, [rawRefetch, weatherQuery.data?.meta?.fetchedAt]);

  const selectLocation = useCallback(
    (nextLocation, { recordRecent = true } = {}) => {
      if (!nextLocation) return;
      setActiveLocation(nextLocation);
      if (recordRecent) addRecentSearch(nextLocation);
    },
    [setActiveLocation, addRecentSearch]
  );

  const detectCurrentLocation = useCallback(
    ({ silent = false } = {}) => {
      if (typeof navigator === 'undefined' || !navigator.geolocation) {
        if (!silent) {
          setGeoState({ loading: false, error: 'geolocation.unsupported' });
        }
        return;
      }

      setGeoState({ loading: true, error: null });

      const handleSuccess = async (pos) => {
        try {
          const { latitude, longitude, accuracy } = pos.coords;
          const resolved = await reverseGeocode({
            latitude,
            longitude,
            language: i18n.language,
          });
          selectLocation(
            {
              ...resolved,
              isCurrentLocation: true,
              accuracy: Number.isFinite(accuracy) ? Math.round(accuracy) : null,
            },
            { recordRecent: false }
          );
          setGeoState({ loading: false, error: null });
        } catch {
          setGeoState({ loading: false, error: silent ? null : 'geolocation.unavailable' });
        }
      };

      const handleLowAccuracyFallback = () => {
        navigator.geolocation.getCurrentPosition(
          handleSuccess,
          (err) => {
            if (silent) {
              setGeoState({ loading: false, error: null });
              return;
            }
            if (err.code === 1) {
              setGeoState({ loading: false, error: 'geolocation.denied' });
            } else {
              setGeoState({ loading: false, error: 'geolocation.unavailable' });
            }
          },
          {
            enableHighAccuracy: false,
            timeout: 9000,
            maximumAge: 180000,
          }
        );
      };

      navigator.geolocation.getCurrentPosition(
        handleSuccess,
        (err) => {
          if (err.code === 1) {
            setGeoState({ loading: false, error: silent ? null : 'geolocation.denied' });
          } else {
            // Try fast network/cell location if GPS high-accuracy times out
            handleLowAccuracyFallback();
          }
        },
        {
          enableHighAccuracy: true,
          timeout: 7000,
          maximumAge: 60000,
        }
      );
    },
    [i18n.language, selectLocation]
  );

  // Automatically request geolocation once on a user's first visit (non-blocking, silent on error/denial)
  useEffect(() => {
    if (geoAutoAttemptedRef.current) return;
    geoAutoAttemptedRef.current = true;
    if (typeof window === 'undefined' || typeof navigator === 'undefined' || !navigator.geolocation) {
      return;
    }
    try {
      const alreadyPrompted = localStorage.getItem(GEO_AUTO_KEY);
      if (alreadyPrompted) return;
      localStorage.setItem(GEO_AUTO_KEY, '1');
    } catch {
      return;
    }
    if (location?.isCurrentLocation) return;
    const timer = window.setTimeout(() => {
      detectCurrentLocation({ silent: true });
    }, 350);
    return () => window.clearTimeout(timer);
  }, [detectCurrentLocation, location?.isCurrentLocation]);

  const advisories = useMemo(() => {
    if (!weatherQuery.data?.weather) return [];
    return evaluateThresholdAdvisories(weatherQuery.data.weather, prefs.alertThresholds).filter(
      (a) => !prefs.dismissedAlertIds.includes(a.id)
    );
  }, [weatherQuery.data?.weather, prefs.alertThresholds, prefs.dismissedAlertIds]);

  // Trigger browser notification sparingly when enabled & high-priority advisory fires
  useEffect(() => {
    if (!prefs.notificationsEnabled) return;
    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
    if (!advisories.length) return;

    const first = advisories[0];
    const notifyKey = `weatherly_notified_${location.id}_${first.id}_${new Date().toISOString().slice(0, 13)}`;
    try {
      if (sessionStorage.getItem(notifyKey)) return;
      sessionStorage.setItem(notifyKey, '1');
      new Notification(`${t('app.name')} — ${location.name}`, {
        body: t(first.titleKey, first.params),
        icon: '/icons/weatherly-icon.svg',
      });
    } catch {
      // ignore Notification constructor restriction in unsupported environments
    }
  }, [advisories, location.id, location.name, prefs.notificationsEnabled, t]);

  const value = useMemo(
    () => ({
      location,
      selectLocation,
      forecastDays,
      setForecastDays,
      weather: weatherQuery.data?.weather || null,
      airQuality: weatherQuery.data?.airQuality || null,
      openWeatherSupplement: weatherQuery.data?.openWeatherSupplement || null,
      meta: weatherQuery.data?.meta || null,
      isLoading: weatherQuery.isLoading,
      isFetching: weatherQuery.isFetching,
      isError: weatherQuery.isError,
      error: weatherQuery.error,
      refetch: refetchLive,
      isOnline,
      geoState,
      detectCurrentLocation,
      advisories,
      swUpdateAvailable,
    }),
    [
      location,
      selectLocation,
      forecastDays,
      weatherQuery.data,
      weatherQuery.isLoading,
      weatherQuery.isFetching,
      weatherQuery.isError,
      weatherQuery.error,
      refetchLive,
      isOnline,
      geoState,
      detectCurrentLocation,
      advisories,
      swUpdateAvailable,
    ]
  );

  return <WeatherContext.Provider value={value}>{children}</WeatherContext.Provider>;
}

export function useWeather() {
  const ctx = useContext(WeatherContext);
  if (!ctx) throw new Error('useWeather must be used within WeatherProvider');
  return ctx;
}
