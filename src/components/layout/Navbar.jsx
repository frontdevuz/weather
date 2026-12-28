import {
  CloudSun,
  Compass,
  Globe,
  Leaf,
  Menu,
  Moon,
  Plane,
  Settings,
  Shirt,
  Sun,
  WifiOff,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { NavLink } from 'react-router-dom';
import styled from 'styled-components';
import { usePreferences } from '../../context/PreferencesContext.jsx';
import { useWeather } from '../../context/WeatherContext.jsx';
import { GlobalSearch } from '../search/GlobalSearch.jsx';

const HeaderBar = styled.header`
  position: sticky;
  top: 0;
  z-index: 60;
  background: ${({ theme }) =>
    theme.mode === 'dark' ? 'rgba(6, 11, 30, 0.78)' : 'rgba(244, 248, 255, 0.84)'};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  backdrop-filter: blur(20px) saturate(160%);
  -webkit-backdrop-filter: blur(20px) saturate(160%);
`;

const HeaderInner = styled.div`
  max-width: 1440px;
  margin: 0 auto;
  padding: 0.62rem max(0.75rem, env(safe-area-inset-right)) 0.62rem max(0.75rem, env(safe-area-inset-left));
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.55rem 0.65rem;

  @media (min-width: 768px) {
    padding: 0.75rem 1.25rem;
    gap: 0.65rem 0.85rem;
  }
`;

const SearchSlot = styled.div`
  order: 3;
  flex: 1 1 100%;
  width: 100%;
  min-width: 0;

  @media (min-width: 768px) {
    order: 0;
    flex: 1 1 280px;
    max-width: 440px;
  }
`;

const BrandLink = styled(NavLink)`
  display: flex;
  align-items: center;
  gap: 0.6rem;
  text-decoration: none;
  flex-shrink: 0;

  img {
    width: 34px;
    height: 34px;
    border-radius: 10px;
  }

  .brand-text {
    display: flex;
    flex-direction: column;
    line-height: 1.05;
  }

  .brand-name {
    font-size: clamp(0.94rem, 3.6vw, 1.05rem);
    font-weight: 800;
    letter-spacing: 0.08em;
    background: linear-gradient(120deg, #38bdf8, #a855f7);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
  }

  .brand-tag {
    font-size: 0.68rem;
    color: ${({ theme }) => theme.colors.textMuted};
    font-weight: 500;
    max-width: 150px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;

    @media (max-width: 420px) {
      display: none;
    }
  }
`;

const NavLinks = styled.nav`
  display: none;
  align-items: center;
  gap: 0.3rem;

  @media (min-width: 1120px) {
    display: flex;
  }
`;

const StyledNavLink = styled(NavLink)`
  display: inline-flex;
  align-items: center;
  gap: 0.42rem;
  padding: 0.46rem 0.78rem;
  border-radius: 999px;
  font-size: 0.84rem;
  font-weight: 600;
  text-decoration: none;
  color: ${({ theme }) => theme.colors.textSecondary};
  transition: background-color 0.18s ease, color 0.18s ease;

  &:hover {
    color: ${({ theme }) => theme.colors.textPrimary};
    background: rgba(56, 189, 248, 0.12);
  }

  &.active {
    color: ${({ theme }) => theme.colors.textPrimary};
    background: linear-gradient(135deg, rgba(56, 189, 248, 0.24), rgba(168, 85, 247, 0.22));
    border: 1px solid ${({ theme }) => theme.colors.borderStrong};
  }
`;

const ControlsGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 0.4rem;
  flex-shrink: 0;

  @media (max-width: 420px) {
    gap: 0.3rem;
  }
`;

const CompactSelect = styled.select`
  background: ${({ theme }) => theme.colors.bgElevated};
  color: ${({ theme }) => theme.colors.textPrimary};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 999px;
  padding: 0.4rem 0.62rem;
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;

  @media (max-width: 420px) {
    padding: 0.32rem 0.48rem;
    font-size: 0.74rem;
  }
`;

const CircleButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 999px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.bgElevated};
  color: ${({ theme }) => theme.colors.textPrimary};
  cursor: pointer;
  transition: border-color 0.15s ease;

  &:hover {
    border-color: ${({ theme }) => theme.colors.accentBlue};
  }

  @media (max-width: 420px) {
    width: 33px;
    height: 33px;
  }
`;

const MobileMenuBtn = styled(CircleButton)`
  @media (min-width: 1120px) {
    display: none;
  }
`;

const MobileDrawer = styled.nav`
  padding: 0.75rem max(1rem, env(safe-area-inset-right)) 1rem max(1rem, env(safe-area-inset-left));
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  border-top: 1px solid ${({ theme }) => theme.colors.border};

  @media (min-width: 1120px) {
    display: none;
  }
`;

const StatusStrip = styled.div`
  background: ${({ $warn }) => ($warn ? 'rgba(245, 158, 11, 0.16)' : 'rgba(56, 189, 248, 0.14)')};
  border-top: 1px solid ${({ theme }) => theme.colors.border};
  padding: 0.4rem max(0.85rem, env(safe-area-inset-right)) 0.4rem max(0.85rem, env(safe-area-inset-left));
  font-size: 0.8rem;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.6rem;
  flex-wrap: wrap;
  text-align: center;
`;

export function Navbar() {
  const { t, i18n } = useTranslation();
  const { prefs, resolvedThemeMode, setThemeMode, updateUnit } = usePreferences();
  const { isOnline, meta, swUpdateAvailable } = useWeather();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { to: '/', label: t('nav.dashboard'), icon: CloudSun },
    { to: '/explorer', label: t('nav.explorer'), icon: Globe },
    { to: '/wardrobe', label: t('nav.wardrobe'), icon: Shirt },
    { to: '/environment', label: t('nav.environment'), icon: Leaf },
    { to: '/travel', label: t('nav.travel'), icon: Plane },
    { to: '/settings', label: t('nav.settings'), icon: Settings },
  ];

  const handleReloadSw = () => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.getRegistration().then((reg) => {
        if (reg?.waiting) reg.waiting.postMessage({ type: 'SKIP_WAITING' });
      });
    }
    window.location.reload();
  };

  return (
    <HeaderBar>
      <HeaderInner>
        <BrandLink to="/">
          <img src="/icons/weatherly-icon.svg" alt="WEATHERLY" />
          <span className="brand-text">
            <span className="brand-name">WEATHERLY</span>
            <span className="brand-tag">{t('app.tagline')}</span>
          </span>
        </BrandLink>

        <SearchSlot>
          <GlobalSearch />
        </SearchSlot>

        <NavLinks aria-label="Main navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <StyledNavLink key={item.to} to={item.to} end={item.to === '/'}>
                <Icon size={15} aria-hidden="true" />
                {item.label}
              </StyledNavLink>
            );
          })}
        </NavLinks>

        <ControlsGroup>
          <CompactSelect
            aria-label={t('settings.language')}
            value={i18n.language}
            onChange={(e) => i18n.changeLanguage(e.target.value)}
          >
            <option value="en">EN</option>
            <option value="uz">UZ</option>
            <option value="ru">RU</option>
          </CompactSelect>

          <CircleButton
            type="button"
            onClick={() => updateUnit('temperature', prefs.units.temperature === 'c' ? 'f' : 'c')}
            aria-label={t('settings.temperatureUnit')}
            title={t('settings.temperatureUnit')}
            style={{ fontSize: '0.78rem', fontWeight: 700 }}
          >
            °{prefs.units.temperature.toUpperCase()}
          </CircleButton>

          <CircleButton
            type="button"
            onClick={() => setThemeMode(resolvedThemeMode === 'dark' ? 'light' : 'dark')}
            aria-label={t('settings.theme')}
            title={t('settings.theme')}
          >
            {resolvedThemeMode === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </CircleButton>

          <MobileMenuBtn
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </MobileMenuBtn>
        </ControlsGroup>
      </HeaderInner>

      {mobileOpen && (
        <MobileDrawer aria-label="Mobile navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <StyledNavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
              >
                <Icon size={16} aria-hidden="true" />
                {item.label}
              </StyledNavLink>
            );
          })}
        </MobileDrawer>
      )}

      {(!isOnline || meta?.isStale) && (
        <StatusStrip $warn role="status">
          <WifiOff size={15} />
          <span>{!isOnline ? t('status.offline') : t('status.stale')}</span>
          {meta?.isStale && <strong>• {t('status.stale')}</strong>}
        </StatusStrip>
      )}

      {swUpdateAvailable && (
        <StatusStrip role="status">
          <Compass size={15} />
          <span>{t('status.updateAvailable')}</span>
          <button
            type="button"
            onClick={handleReloadSw}
            style={{
              background: '#2563eb',
              color: '#fff',
              border: 'none',
              borderRadius: '999px',
              padding: '0.25rem 0.7rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            {t('status.reloadApp')}
          </button>
        </StatusStrip>
      )}
    </HeaderBar>
  );
}
