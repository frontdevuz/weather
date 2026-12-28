import { useQuery } from '@tanstack/react-query';
import {
  Clock,
  LocateFixed,
  MapPin,
  Search,
  Star,
  X,
} from 'lucide-react';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import styled from 'styled-components';
import { usePreferences } from '../../context/PreferencesContext.jsx';
import { useWeather } from '../../context/WeatherContext.jsx';
import { useDebounce } from '../../hooks/useDebounce.js';
import { searchLocations } from '../../services/api/openMeteo/geocodingService.js';
import { queryKeys } from '../../services/api/queryKeys.js';
import { countryCodeToFlag } from '../../utils/formatters.js';

const SearchContainer = styled.div`
  position: relative;
  width: 100%;
  max-width: 100%;

  @media (min-width: 768px) {
    max-width: 470px;
  }
`;

const InputRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.45rem;
  background: ${({ theme }) => theme.colors.bgElevated};
  border: 1px solid ${({ theme, $focused }) => ($focused ? theme.colors.accentBlue : theme.colors.border)};
  border-radius: 999px;
  padding: 0.35rem 0.55rem 0.35rem 0.9rem;
  box-shadow: ${({ $focused, theme }) => ($focused ? theme.shadows.glow : 'none')};
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
`;

const Input = styled.input`
  flex: 1;
  min-width: 0;
  border: none;
  background: transparent;
  color: ${({ theme }) => theme.colors.textPrimary};
  font-size: 0.9rem;
  outline: none;

  &::placeholder {
    color: ${({ theme }) => theme.colors.textMuted};
  }

  /* Prevent iOS Safari auto-zoom on focus */
  @media (max-width: 640px) {
    font-size: 16px;
  }
`;

const IconBtn = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 999px;
  border: none;
  background: ${({ $highlight }) => ($highlight ? 'rgba(56, 189, 248, 0.16)' : 'transparent')};
  color: ${({ theme, $highlight }) => ($highlight ? theme.colors.accentBlue : theme.colors.textSecondary)};
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease;

  &:hover:not(:disabled) {
    background: rgba(56, 189, 248, 0.2);
    color: ${({ theme }) => theme.colors.textPrimary};
  }

  &:disabled {
    opacity: 0.5;
    cursor: wait;
  }
`;

const Dropdown = styled.div`
  position: absolute;
  top: calc(100% + 0.55rem);
  left: 0;
  right: 0;
  z-index: 80;
  max-height: min(60vh, 430px);
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  border-radius: var(--radius-md);
  background: ${({ theme }) => (theme.mode === 'dark' ? 'rgba(10, 18, 48, 0.96)' : 'rgba(255, 255, 255, 0.98)')};
  border: 1px solid ${({ theme }) => theme.colors.borderStrong};
  box-shadow: ${({ theme }) => theme.shadows.card};
  backdrop-filter: blur(20px);
  padding: 0.55rem;
`;

const GroupTitle = styled.div`
  display: flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: ${({ theme }) => theme.colors.textMuted};
  padding: 0.4rem 0.6rem 0.25rem;
`;

const HintBanner = styled.div`
  font-size: 0.76rem;
  color: ${({ theme }) => theme.colors.accentBlue};
  background: rgba(56, 189, 248, 0.1);
  border-radius: var(--radius-sm);
  padding: 0.4rem 0.65rem;
  margin-bottom: 0.35rem;
`;

const ResultItem = styled.button`
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  text-align: left;
  padding: 0.6rem 0.7rem;
  border-radius: var(--radius-sm);
  border: 1px solid transparent;
  background: ${({ $active }) => ($active ? 'rgba(56, 189, 248, 0.16)' : 'transparent')};
  color: ${({ theme }) => theme.colors.textPrimary};
  cursor: pointer;

  &:hover {
    background: rgba(56, 189, 248, 0.14);
  }
`;

const ResultMeta = styled.div`
  display: flex;
  flex-direction: column;
  min-width: 0;
  gap: 0.12rem;

  strong {
    font-size: 0.9rem;
    font-weight: 600;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  span {
    font-size: 0.76rem;
    color: ${({ theme }) => theme.colors.textMuted};
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
`;

const CoordTag = styled.span`
  font-family: var(--font-mono);
  font-size: 0.72rem;
  color: ${({ theme }) => theme.colors.textMuted};
  flex-shrink: 0;

  @media (max-width: 420px) {
    display: none;
  }
`;

const EmptyMsg = styled.div`
  padding: 1rem 0.75rem;
  text-align: center;
  font-size: 0.84rem;
  color: ${({ theme }) => theme.colors.textMuted};
`;

const GeoErrorNote = styled.div`
  margin-top: 0.35rem;
  font-size: 0.75rem;
  color: #fbbf24;
  padding: 0 0.5rem;
`;

export function GlobalSearch({ onSelectOverride = null, placeholderOverride = null }) {
  const { t, i18n } = useTranslation();
  const { prefs, isFavorite } = usePreferences();
  const { selectLocation, detectCurrentLocation, geoState } = useWeather();

  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const debouncedQuery = useDebounce(query, 320);
  const containerRef = useRef(null);
  const listboxId = useId();

  useEffect(() => {
    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const searchQuery = useQuery({
    queryKey: queryKeys.geocoding(debouncedQuery, i18n.language),
    queryFn: ({ signal }) =>
      searchLocations(debouncedQuery, { language: i18n.language, count: 10, signal }),
    enabled: debouncedQuery.trim().length >= 2,
    staleTime: 15 * 60 * 1000,
    retry: 1,
  });

  const results = searchQuery.data?.results || [];
  const hasDuplicates = useMemo(() => {
    const names = results.map((r) => r.name.toLowerCase());
    return new Set(names).size < names.length;
  }, [results]);

  const flatSelectable = useMemo(() => {
    if (debouncedQuery.trim().length >= 2) return results;
    const seen = new Set();
    const merged = [];
    [...prefs.favorites, ...prefs.recentSearches].forEach((item) => {
      const k = `${item.latitude.toFixed(2)}_${item.longitude.toFixed(2)}`;
      if (!seen.has(k)) {
        seen.add(k);
        merged.push(item);
      }
    });
    return merged;
  }, [debouncedQuery, prefs.favorites, prefs.recentSearches, results]);

  const handleSelect = (loc) => {
    if (onSelectOverride) {
      onSelectOverride(loc);
    } else {
      selectLocation(loc);
    }
    setOpen(false);
    setQuery('');
    setActiveIndex(-1);
  };

  const handleKeyDown = (e) => {
    if (!open && (e.key === 'ArrowDown' || e.key === 'Enter')) {
      setOpen(true);
      return;
    }
    if (e.key === 'Escape') {
      setOpen(false);
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => Math.min(flatSelectable.length - 1, prev + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => Math.max(0, prev - 1));
    } else if (e.key === 'Enter' && activeIndex >= 0 && flatSelectable[activeIndex]) {
      e.preventDefault();
      handleSelect(flatSelectable[activeIndex]);
    }
  };

  return (
    <SearchContainer ref={containerRef}>
      <InputRow $focused={open}>
        <Search size={17} style={{ opacity: 0.7, flexShrink: 0 }} aria-hidden="true" />
        <Input
          type="search"
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
            setActiveIndex(-1);
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholderOverride || t('search.placeholder')}
          aria-label={t('search.label')}
          aria-expanded={open}
          aria-controls={listboxId}
          role="combobox"
          aria-autocomplete="list"
        />
        {query && (
          <IconBtn
            type="button"
            onClick={() => {
              setQuery('');
              setActiveIndex(-1);
            }}
            aria-label={t('search.clear')}
            title={t('search.clear')}
          >
            <X size={15} />
          </IconBtn>
        )}
        <IconBtn
          type="button"
          $highlight
          disabled={geoState.loading}
          onClick={() => detectCurrentLocation({ silent: false })}
          aria-label={t('search.detectLocation')}
          title={t('search.detectLocation')}
        >
          <LocateFixed size={16} className={geoState.loading ? 'spin' : ''} />
        </IconBtn>
      </InputRow>

      {geoState.error && <GeoErrorNote role="status">{t(geoState.error)}</GeoErrorNote>}

      {open && (
        <Dropdown id={listboxId} role="listbox" aria-label={t('search.results')}>
          {debouncedQuery.trim().length >= 2 ? (
            <>
              {searchQuery.isLoading && <EmptyMsg>{t('status.loadingWeather')}</EmptyMsg>}
              {searchQuery.isError && <EmptyMsg>{t('search.error')}</EmptyMsg>}
              {!searchQuery.isLoading && !searchQuery.isError && results.length === 0 && (
                <EmptyMsg>
                  <strong>{t('search.emptyTitle')}</strong>
                  <div>{t('search.emptyDesc')}</div>
                </EmptyMsg>
              )}
              {results.length > 0 && (
                <>
                  <GroupTitle>
                    <MapPin size={13} /> {t('search.results')}
                  </GroupTitle>
                  {hasDuplicates && <HintBanner>{t('search.disambiguationHint')}</HintBanner>}
                  {results.map((loc, idx) => (
                    <ResultItem
                      key={loc.id}
                      type="button"
                      role="option"
                      aria-selected={idx === activeIndex}
                      $active={idx === activeIndex}
                      onClick={() => handleSelect(loc)}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', minWidth: 0 }}>
                        <span style={{ fontSize: '1.15rem' }}>{countryCodeToFlag(loc.countryCode)}</span>
                        <ResultMeta>
                          <strong>
                            {loc.name}
                            {isFavorite(loc) ? ' ★' : ''}
                          </strong>
                          <span>
                            {[loc.admin1, loc.country].filter(Boolean).join(' • ')}
                            {loc.elevation !== null ? ` • ${Math.round(loc.elevation)}m` : ''}
                          </span>
                        </ResultMeta>
                      </div>
                      <CoordTag>
                        {loc.latitude.toFixed(2)}, {loc.longitude.toFixed(2)}
                      </CoordTag>
                    </ResultItem>
                  ))}
                </>
              )}
            </>
          ) : (
            <>
              {query.trim().length === 1 && <EmptyMsg>{t('search.minChars')}</EmptyMsg>}
              {prefs.favorites.length > 0 && (
                <>
                  <GroupTitle>
                    <Star size={13} /> {t('search.favorites')}
                  </GroupTitle>
                  {prefs.favorites.map((loc, idx) => (
                    <ResultItem
                      key={`fav-${loc.id}`}
                      type="button"
                      role="option"
                      aria-selected={idx === activeIndex}
                      $active={idx === activeIndex}
                      onClick={() => handleSelect(loc)}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', minWidth: 0 }}>
                        <span>{countryCodeToFlag(loc.countryCode)}</span>
                        <ResultMeta>
                          <strong>{loc.name}</strong>
                          <span>{[loc.admin1, loc.country].filter(Boolean).join(' • ')}</span>
                        </ResultMeta>
                      </div>
                      <CoordTag>
                        {loc.latitude.toFixed(2)}, {loc.longitude.toFixed(2)}
                      </CoordTag>
                    </ResultItem>
                  ))}
                </>
              )}
              {prefs.recentSearches.length > 0 && (
                <>
                  <GroupTitle>
                    <Clock size={13} /> {t('search.recent')}
                  </GroupTitle>
                  {prefs.recentSearches.map((loc) => (
                    <ResultItem
                      key={`rec-${loc.id}`}
                      type="button"
                      role="option"
                      onClick={() => handleSelect(loc)}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', minWidth: 0 }}>
                        <span>{countryCodeToFlag(loc.countryCode)}</span>
                        <ResultMeta>
                          <strong>{loc.name}</strong>
                          <span>{[loc.admin1, loc.country].filter(Boolean).join(' • ')}</span>
                        </ResultMeta>
                      </div>
                      <CoordTag>
                        {loc.latitude.toFixed(2)}, {loc.longitude.toFixed(2)}
                      </CoordTag>
                    </ResultItem>
                  ))}
                </>
              )}
            </>
          )}
        </Dropdown>
      )}
    </SearchContainer>
  );
}
