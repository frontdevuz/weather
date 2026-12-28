import { CloudSun, Globe, Leaf, Plane, Shirt } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { NavLink } from 'react-router-dom';
import styled from 'styled-components';
import { Footer } from './Footer.jsx';
import { Navbar } from './Navbar.jsx';

const MainShell = styled.main`
  max-width: 1440px;
  margin: 0 auto;
  padding: 1rem max(0.85rem, env(safe-area-inset-right)) 2rem max(0.85rem, env(safe-area-inset-left));
  min-height: calc(100vh - 180px);

  @media (min-width: 768px) {
    padding: 1.25rem 1.25rem 2rem;
  }

  @media (max-width: 767px) {
    padding-bottom: calc(5.2rem + env(safe-area-inset-bottom));
  }
`;

const MobileBottomNav = styled.nav`
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 65;
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 0.15rem;
  padding: 0.42rem 0.35rem calc(0.42rem + env(safe-area-inset-bottom));
  background: ${({ theme }) =>
    theme.mode === 'dark' ? 'rgba(6, 11, 30, 0.9)' : 'rgba(248, 251, 255, 0.94)'};
  border-top: 1px solid ${({ theme }) => theme.colors.borderStrong};
  backdrop-filter: blur(18px) saturate(160%);
  -webkit-backdrop-filter: blur(18px) saturate(160%);

  @media (min-width: 768px) {
    display: none;
  }
`;

const BottomNavLink = styled(NavLink)`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.18rem;
  padding: 0.3rem 0.15rem;
  border-radius: 12px;
  text-decoration: none;
  font-size: 0.65rem;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.textMuted};
  transition: color 0.15s ease, background-color 0.15s ease;
  min-width: 0;

  span {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 100%;
  }

  &.active {
    color: ${({ theme }) => theme.colors.accentBlue};
    background: rgba(56, 189, 248, 0.12);
  }
`;

export function Layout({ children }) {
  const { t, i18n } = useTranslation();

  const quickTabs = [
    { to: '/', label: t('nav.dashboard'), shortLabel: i18n.language === 'uz' ? 'Asosiy' : t('nav.dashboard').split(' ')[0], icon: CloudSun, end: true },
    { to: '/explorer', label: t('nav.explorer'), shortLabel: i18n.language === 'uz' ? 'Globus' : i18n.language === 'ru' ? 'Глобус' : 'Globe', icon: Globe },
    { to: '/wardrobe', label: t('nav.wardrobe'), shortLabel: i18n.language === 'uz' ? 'Kiyim' : i18n.language === 'ru' ? 'Образ' : 'Outfit', icon: Shirt },
    { to: '/environment', label: t('nav.environment'), shortLabel: i18n.language === 'uz' ? 'Havo' : i18n.language === 'ru' ? 'Воздух' : 'Air', icon: Leaf },
    { to: '/travel', label: t('nav.travel'), shortLabel: i18n.language === 'uz' ? 'Sayohat' : i18n.language === 'ru' ? 'Поездки' : 'Travel', icon: Plane },
  ];

  return (
    <>
      <a className="skip-link" href="#main-content">
        {t('app.skipToContent')}
      </a>
      <Navbar />
      <MainShell id="main-content" tabIndex={-1}>
        {children}
      </MainShell>
      <Footer />
      <MobileBottomNav aria-label="Quick mobile navigation">
        {quickTabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <BottomNavLink key={tab.to} to={tab.to} end={tab.end}>
              <Icon size={18} aria-hidden="true" />
              <span>{tab.shortLabel}</span>
            </BottomNavLink>
          );
        })}
      </MobileBottomNav>
    </>
  );
}
