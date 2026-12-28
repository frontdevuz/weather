import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import styled from 'styled-components';

const FooterShell = styled.footer`
  margin-top: 3rem;
  border-top: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) =>
    theme.mode === 'dark' ? 'rgba(5, 10, 30, 0.78)' : 'rgba(241, 245, 255, 0.85)'};
  padding: 2rem max(1rem, env(safe-area-inset-right)) 2rem max(1rem, env(safe-area-inset-left));

  @media (max-width: 767px) {
    padding-bottom: calc(5.5rem + env(safe-area-inset-bottom));
  }
`;

const AuthorBadge = styled.div`
  margin-top: 0.65rem;
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.4rem;
  padding: 0.38rem 0.82rem;
  border-radius: 999px;
  background: linear-gradient(135deg, rgba(56, 189, 248, 0.14), rgba(168, 85, 247, 0.14));
  border: 1px solid ${({ theme }) => theme.colors.borderStrong};
  font-size: 0.8rem;
  color: ${({ theme }) => theme.colors.textSecondary};

  strong {
    color: ${({ theme }) => theme.colors.textPrimary};
    font-weight: 700;
  }

  a {
    color: ${({ theme }) => theme.colors.accentBlue};
    text-decoration: none;
    font-weight: 600;
  }

  a:hover {
    text-decoration: underline;
  }
`;

const FooterInner = styled.div`
  max-width: 1440px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: 1fr;
  gap: 1.25rem;

  @media (min-width: 860px) {
    grid-template-columns: 1.4fr 1fr auto;
    align-items: center;
  }
`;

const SmallText = styled.p`
  margin: 0.25rem 0;
  font-size: 0.82rem;
  color: ${({ theme }) => theme.colors.textMuted};
  line-height: 1.5;
`;

const LangRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.45rem;
  flex-wrap: wrap;

  button {
    padding: 0.35rem 0.75rem;
    border-radius: 999px;
    border: 1px solid ${({ theme }) => theme.colors.border};
    background: transparent;
    color: ${({ theme }) => theme.colors.textSecondary};
    font-size: 0.78rem;
    font-weight: 600;
    cursor: pointer;

    &.active {
      border-color: ${({ theme }) => theme.colors.accentBlue};
      color: ${({ theme }) => theme.colors.textPrimary};
      background: rgba(56, 189, 248, 0.14);
    }
  }
`;

export function Footer() {
  const { t, i18n } = useTranslation();

  return (
    <FooterShell>
      <FooterInner>
        <div>
          <strong style={{ letterSpacing: '0.07em' }}>WEATHERLY</strong> — {t('app.philosophy')}
          <SmallText>{t('footer.attribution')}</SmallText>
          <SmallText>{t('footer.privacy')}</SmallText>
          <AuthorBadge>
            <span>© {new Date().getFullYear()}</span>
            <span>•</span>
            <span>
              {t('footer.authorLabel')}: <strong>{t('footer.author')}</strong>
            </span>
            <span>•</span>
            <a href="https://github.com/frontdevuz/weather" target="_blank" rel="noreferrer">
              GitHub
            </a>
          </AuthorBadge>
        </div>

        <div>
          <SmallText>
            <strong>{t('footer.providers')}:</strong>{' '}
            <a href="https://open-meteo.com/en/docs" target="_blank" rel="noreferrer">
              Open-Meteo API
            </a>{' '}
            •{' '}
            <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">
              OpenStreetMap
            </a>{' '}
            •{' '}
            <Link to="/settings">{t('nav.settings')}</Link>
          </SmallText>
        </div>

        <LangRow aria-label={t('settings.language')}>
          {[
            { code: 'en', label: 'English' },
            { code: 'uz', label: "O‘zbekcha" },
            { code: 'ru', label: 'Русский' },
          ].map((lang) => (
            <button
              key={lang.code}
              type="button"
              className={i18n.language === lang.code ? 'active' : ''}
              onClick={() => i18n.changeLanguage(lang.code)}
            >
              {lang.label}
            </button>
          ))}
        </LangRow>
      </FooterInner>
    </FooterShell>
  );
}
