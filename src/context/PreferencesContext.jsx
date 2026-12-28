import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { DEFAULT_LOCATION, GLOBAL_HUB_CITIES } from '../constants/cities.js';
import { UNIT_PRESETS } from '../utils/units.js';

const STORAGE_KEY = 'weatherly_preferences_v1';

const DEFAULT_PREFERENCES = {
  themeMode: 'dark', // 'dark' | 'light' | 'system'
  units: {
    preset: 'metric',
    temperature: 'c',
    wind: 'kmh',
    precipitation: 'mm',
    pressure: 'hpa',
    visibility: 'km',
  },
  activeLocation: DEFAULT_LOCATION,
  favorites: [DEFAULT_LOCATION, GLOBAL_HUB_CITIES[1], GLOBAL_HUB_CITIES[3]],
  recentSearches: [],
  savedOutfits: [],
  savedTravelDestinations: [],
  comparisonCities: [DEFAULT_LOCATION, GLOBAL_HUB_CITIES[1], GLOBAL_HUB_CITIES[2], GLOBAL_HUB_CITIES[3]],
  checkedEssentials: {},
  alertThresholds: {
    highTempC: 35,
    lowTempC: -2,
    windSpeedKmh: 45,
    rainMm: 5,
    uvIndex: 7,
  },
  dismissedAlertIds: [],
  notificationsEnabled: false,
  reducedMotion: false,
  qualityPreset: 'auto', // 'auto' | 'high' | 'low'
  thunderAudio: false,
};

function loadPreferences() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PREFERENCES;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_PREFERENCES,
      ...parsed,
      units: { ...DEFAULT_PREFERENCES.units, ...(parsed.units || {}) },
      alertThresholds: { ...DEFAULT_PREFERENCES.alertThresholds, ...(parsed.alertThresholds || {}) },
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

const PreferencesContext = createContext(null);

export function PreferencesProvider({ children }) {
  const [prefs, setPrefs] = useState(loadPreferences);
  const [systemPrefersDark, setSystemPrefersDark] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return true;
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e) => setSystemPrefersDark(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // ignore storage quota errors
    }
  }, [prefs]);

  const resolvedThemeMode =
    prefs.themeMode === 'system' ? (systemPrefersDark ? 'dark' : 'light') : prefs.themeMode;

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', resolvedThemeMode);
    }
  }, [resolvedThemeMode]);

  const setThemeMode = useCallback((themeMode) => {
    setPrefs((prev) => ({ ...prev, themeMode }));
  }, []);

  const setUnitPreset = useCallback((preset) => {
    const next = UNIT_PRESETS[preset] || UNIT_PRESETS.metric;
    setPrefs((prev) => ({
      ...prev,
      units: { preset, ...next },
    }));
  }, []);

  const updateUnit = useCallback((key, value) => {
    setPrefs((prev) => ({
      ...prev,
      units: { ...prev.units, preset: 'custom', [key]: value },
    }));
  }, []);

  const setActiveLocation = useCallback((location) => {
    if (!location) return;
    setPrefs((prev) => ({
      ...prev,
      activeLocation: location,
    }));
  }, []);

  const addRecentSearch = useCallback((location) => {
    if (!location) return;
    setPrefs((prev) => {
      const filtered = prev.recentSearches.filter(
        (item) => !(Math.abs(item.latitude - location.latitude) < 0.01 && Math.abs(item.longitude - location.longitude) < 0.01)
      );
      return {
        ...prev,
        recentSearches: [location, ...filtered].slice(0, 8),
      };
    });
  }, []);

  const toggleFavorite = useCallback((location) => {
    if (!location) return;
    setPrefs((prev) => {
      const exists = prev.favorites.some(
        (f) => Math.abs(f.latitude - location.latitude) < 0.02 && Math.abs(f.longitude - location.longitude) < 0.02
      );
      const favorites = exists
        ? prev.favorites.filter(
            (f) => !(Math.abs(f.latitude - location.latitude) < 0.02 && Math.abs(f.longitude - location.longitude) < 0.02)
          )
        : [location, ...prev.favorites].slice(0, 20);
      return { ...prev, favorites };
    });
  }, []);

  const isFavorite = useCallback(
    (location) => {
      if (!location) return false;
      return prefs.favorites.some(
        (f) => Math.abs(f.latitude - location.latitude) < 0.02 && Math.abs(f.longitude - location.longitude) < 0.02
      );
    },
    [prefs.favorites]
  );

  const saveOutfit = useCallback((outfitSnapshot) => {
    setPrefs((prev) => {
      const id = outfitSnapshot.id || `${outfitSnapshot.style}-${Date.now()}`;
      const next = [{ ...outfitSnapshot, id, savedAt: new Date().toISOString() }, ...prev.savedOutfits].slice(0, 12);
      return { ...prev, savedOutfits: next };
    });
  }, []);

  const removeSavedOutfit = useCallback((id) => {
    setPrefs((prev) => ({
      ...prev,
      savedOutfits: prev.savedOutfits.filter((o) => o.id !== id),
    }));
  }, []);

  const toggleEssentialItem = useCallback((itemId) => {
    setPrefs((prev) => ({
      ...prev,
      checkedEssentials: {
        ...prev.checkedEssentials,
        [itemId]: !prev.checkedEssentials[itemId],
      },
    }));
  }, []);

  const resetEssentialsChecklist = useCallback(() => {
    setPrefs((prev) => ({ ...prev, checkedEssentials: {} }));
  }, []);

  const saveTravelDestination = useCallback((dest) => {
    if (!dest) return;
    setPrefs((prev) => {
      const filtered = prev.savedTravelDestinations.filter(
        (d) => !(Math.abs(d.latitude - dest.latitude) < 0.02 && Math.abs(d.longitude - dest.longitude) < 0.02)
      );
      return { ...prev, savedTravelDestinations: [dest, ...filtered].slice(0, 10) };
    });
  }, []);

  const removeTravelDestination = useCallback((id) => {
    setPrefs((prev) => ({
      ...prev,
      savedTravelDestinations: prev.savedTravelDestinations.filter((d) => d.id !== id),
    }));
  }, []);

  const addComparisonCity = useCallback((city) => {
    if (!city) return;
    setPrefs((prev) => {
      const exists = prev.comparisonCities.some(
        (c) => Math.abs(c.latitude - city.latitude) < 0.02 && Math.abs(c.longitude - city.longitude) < 0.02
      );
      if (exists) return prev;
      return { ...prev, comparisonCities: [...prev.comparisonCities, city].slice(0, 8) };
    });
  }, []);

  const removeComparisonCity = useCallback((id) => {
    setPrefs((prev) => ({
      ...prev,
      comparisonCities: prev.comparisonCities.filter((c) => c.id !== id),
    }));
  }, []);

  const updateAlertThreshold = useCallback((key, value) => {
    setPrefs((prev) => ({
      ...prev,
      alertThresholds: {
        ...prev.alertThresholds,
        [key]: Number(value),
      },
    }));
  }, []);

  const dismissAlert = useCallback((alertId) => {
    setPrefs((prev) => ({
      ...prev,
      dismissedAlertIds: [...new Set([...prev.dismissedAlertIds, alertId])],
    }));
  }, []);

  const updateSetting = useCallback((key, value) => {
    setPrefs((prev) => ({ ...prev, [key]: value }));
  }, []);

  const value = useMemo(
    () => ({
      prefs,
      resolvedThemeMode,
      setThemeMode,
      setUnitPreset,
      updateUnit,
      setActiveLocation,
      addRecentSearch,
      toggleFavorite,
      isFavorite,
      saveOutfit,
      removeSavedOutfit,
      toggleEssentialItem,
      resetEssentialsChecklist,
      saveTravelDestination,
      removeTravelDestination,
      addComparisonCity,
      removeComparisonCity,
      updateAlertThreshold,
      dismissAlert,
      updateSetting,
    }),
    [
      prefs,
      resolvedThemeMode,
      setThemeMode,
      setUnitPreset,
      updateUnit,
      setActiveLocation,
      addRecentSearch,
      toggleFavorite,
      isFavorite,
      saveOutfit,
      removeSavedOutfit,
      toggleEssentialItem,
      resetEssentialsChecklist,
      saveTravelDestination,
      removeTravelDestination,
      addComparisonCity,
      removeComparisonCity,
      updateAlertThreshold,
      dismissAlert,
      updateSetting,
    ]
  );

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export function usePreferences() {
  const ctx = useContext(PreferencesContext);
  if (!ctx) throw new Error('usePreferences must be used within PreferencesProvider');
  return ctx;
}
