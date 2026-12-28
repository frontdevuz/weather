import { Bell, Check, Globe, Palette, Ruler, ShieldCheck, Sliders, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import styled from 'styled-components';
import { Badge, GlassCard, PillButton, SectionHeader, SectionTitle } from '../components/common/GlassCard.jsx';
import { usePreferences } from '../context/PreferencesContext.jsx';
import { getOpenWeatherStatus } from '../services/api/providers/openWeatherProvider.js';
import { clearAllCache } from '../services/api/requestCache.js';

const SettingsGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 1.25rem;

  @media (min-width: 860px) {
    grid-template-columns: 1fr 1fr;
  }
`;

const FieldRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.65rem 1rem;
  padding: 0.65rem 0;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};

  &:last-child {
    border-bottom: none;
  }
`;

const NumInput = styled.input`
  width: 88px;
  padding: 0.35rem 0.6rem;
  border-radius: var(--radius-sm);
  background: ${({ theme }) => theme.colors.bgElevated};
  color: ${({ theme }) => theme.colors.textPrimary};
  border: 1px solid ${({ theme }) => theme.colors.border};

  @media (max-width: 640px) {
    font-size: 16px;
  }
`;

const SelectControl = styled.select`
  padding: 0.4rem 0.7rem;
  border-radius: var(--radius-sm);
  background: ${({ theme }) => theme.colors.bgElevated};
  color: ${({ theme }) => theme.colors.textPrimary};
  border: 1px solid ${({ theme }) => theme.colors.border};
  max-width: 100%;

  @media (max-width: 640px) {
    font-size: 16px;
  }
`;

export function SettingsPage() {
  const { t, i18n } = useTranslation();
  const {
    prefs,
    setThemeMode,
    setUnitPreset,
    updateUnit,
    updateAlertThreshold,
    updateSetting,
  } = usePreferences();

  const [cacheMsg, setCacheMsg] = useState(false);
  const owmStatus = getOpenWeatherStatus();

  const handleClearCache = async () => {
    await clearAllCache();
    setCacheMsg(true);
    setTimeout(() => setCacheMsg(false), 3000);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div>
        <h1 style={{ margin: '0 0 0.25rem', fontSize: 'clamp(1.32rem, 4.5vw, 1.65rem)' }}>{t('settings.title')}</h1>
        <p style={{ margin: 0, opacity: 0.78, fontSize: '0.92rem' }}>{t('settings.subtitle')}</p>
      </div>

      <SettingsGrid>
        {/* Language & Appearance */}
        <GlassCard>
          <SectionHeader>
            <SectionTitle>
              <Globe size={18} /> {t('settings.language')} &amp; <Palette size={18} /> {t('settings.theme')}
            </SectionTitle>
          </SectionHeader>

          <FieldRow>
            <span>{t('settings.language')}</span>
            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
              {[
                { code: 'en', label: 'English' },
                { code: 'uz', label: "O‘zbek" },
                { code: 'ru', label: 'Русский' },
              ].map((l) => (
                <PillButton
                  key={l.code}
                  type="button"
                  $size="sm"
                  $active={i18n.language === l.code}
                  onClick={() => i18n.changeLanguage(l.code)}
                >
                  {l.label}
                </PillButton>
              ))}
            </div>
          </FieldRow>

          <FieldRow>
            <span>{t('settings.theme')}</span>
            <SelectControl
              aria-label={t('settings.theme')}
              value={prefs.themeMode}
              onChange={(e) => setThemeMode(e.target.value)}
            >
              <option value="dark">{t('settings.themes.dark')}</option>
              <option value="light">{t('settings.themes.light')}</option>
              <option value="system">{t('settings.themes.system')}</option>
            </SelectControl>
          </FieldRow>
        </GlassCard>

        {/* Measurement Units */}
        <GlassCard>
          <SectionHeader>
            <SectionTitle>
              <Ruler size={18} /> {t('settings.units')}
            </SectionTitle>
            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
              <PillButton
                type="button"
                $size="sm"
                $active={prefs.units.preset === 'metric'}
                onClick={() => setUnitPreset('metric')}
              >
                {t('settings.unitPresets.metric')}
              </PillButton>
              <PillButton
                type="button"
                $size="sm"
                $active={prefs.units.preset === 'imperial'}
                onClick={() => setUnitPreset('imperial')}
              >
                {t('settings.unitPresets.imperial')}
              </PillButton>
            </div>
          </SectionHeader>

          <FieldRow>
            <span>{t('settings.temperatureUnit')}</span>
            <SelectControl
              value={prefs.units.temperature}
              onChange={(e) => updateUnit('temperature', e.target.value)}
            >
              <option value="c">Celsius (°C)</option>
              <option value="f">Fahrenheit (°F)</option>
            </SelectControl>
          </FieldRow>
          <FieldRow>
            <span>{t('settings.windUnit')}</span>
            <SelectControl
              value={prefs.units.wind}
              onChange={(e) => updateUnit('wind', e.target.value)}
            >
              <option value="kmh">km/h</option>
              <option value="mph">mph</option>
              <option value="ms">m/s</option>
            </SelectControl>
          </FieldRow>
          <FieldRow>
            <span>{t('settings.precipUnit')}</span>
            <SelectControl
              value={prefs.units.precipitation}
              onChange={(e) => updateUnit('precipitation', e.target.value)}
            >
              <option value="mm">mm</option>
              <option value="in">inches (in)</option>
            </SelectControl>
          </FieldRow>
          <FieldRow>
            <span>{t('settings.pressureUnit')}</span>
            <SelectControl
              value={prefs.units.pressure}
              onChange={(e) => updateUnit('pressure', e.target.value)}
            >
              <option value="hpa">hPa</option>
              <option value="inhg">inHg</option>
            </SelectControl>
          </FieldRow>
        </GlassCard>

        {/* Alert Thresholds */}
        <GlassCard>
          <SectionHeader>
            <SectionTitle>
              <Bell size={18} /> {t('settings.alertThresholds')}
            </SectionTitle>
          </SectionHeader>

          <FieldRow>
            <span>{t('settings.highTemp')}</span>
            <NumInput
              type="number"
              value={prefs.alertThresholds.highTempC}
              onChange={(e) => updateAlertThreshold('highTempC', e.target.value)}
            />
          </FieldRow>
          <FieldRow>
            <span>{t('settings.lowTemp')}</span>
            <NumInput
              type="number"
              value={prefs.alertThresholds.lowTempC}
              onChange={(e) => updateAlertThreshold('lowTempC', e.target.value)}
            />
          </FieldRow>
          <FieldRow>
            <span>{t('settings.windAlert')}</span>
            <NumInput
              type="number"
              value={prefs.alertThresholds.windSpeedKmh}
              onChange={(e) => updateAlertThreshold('windSpeedKmh', e.target.value)}
            />
          </FieldRow>
          <FieldRow>
            <span>{t('settings.rainAlert')}</span>
            <NumInput
              type="number"
              value={prefs.alertThresholds.rainMm}
              onChange={(e) => updateAlertThreshold('rainMm', e.target.value)}
            />
          </FieldRow>
          <FieldRow>
            <span>{t('settings.uvAlert')}</span>
            <NumInput
              type="number"
              value={prefs.alertThresholds.uvIndex}
              onChange={(e) => updateAlertThreshold('uvIndex', e.target.value)}
            />
          </FieldRow>
        </GlassCard>

        {/* Accessibility, 3D Performance, Providers & Offline Cache */}
        <GlassCard>
          <SectionHeader>
            <SectionTitle>
              <Sliders size={18} /> {t('settings.accessibility')}
            </SectionTitle>
          </SectionHeader>

          <FieldRow>
            <label htmlFor="reduced-motion-toggle">{t('settings.reducedMotion')}</label>
            <input
              id="reduced-motion-toggle"
              type="checkbox"
              checked={prefs.reducedMotion}
              onChange={(e) => updateSetting('reducedMotion', e.target.checked)}
              style={{ width: 18, height: 18 }}
            />
          </FieldRow>

          <FieldRow>
            <span>{t('settings.qualityPreset')}</span>
            <SelectControl
              value={prefs.qualityPreset}
              onChange={(e) => updateSetting('qualityPreset', e.target.value)}
            >
              <option value="auto">{t('settings.qualities.auto')}</option>
              <option value="high">{t('settings.qualities.high')}</option>
              <option value="low">{t('settings.qualities.low')}</option>
            </SelectControl>
          </FieldRow>

          <FieldRow>
            <span>
              <ShieldCheck size={14} style={{ verticalAlign: 'middle', marginRight: 6 }} />
              {owmStatus.provider}
            </span>
            <Badge $tone={owmStatus.configured ? 'success' : 'info'}>
              {owmStatus.configured ? 'Enabled' : 'Optional (Disabled)'}
            </Badge>
          </FieldRow>

          <FieldRow>
            <span>IndexedDB &amp; Cache</span>
            <PillButton type="button" $size="sm" onClick={handleClearCache}>
              {cacheMsg ? <Check size={14} /> : <Trash2 size={14} />}
              {cacheMsg ? t('settings.cacheCleared') : t('settings.clearCache')}
            </PillButton>
          </FieldRow>
        </GlassCard>
      </SettingsGrid>

      <GlassCard>
        <SectionHeader>
          <SectionTitle>
            <Globe size={18} /> {t('settings.aboutTitle')}
          </SectionTitle>
          <Badge $tone="purple">v1.0 • Real-Time Global Weather</Badge>
        </SectionHeader>
        <FieldRow>
          <div>
            <strong style={{ fontSize: '1.05rem' }}>{t('footer.author')}</strong>
            <div style={{ fontSize: '0.84rem', opacity: 0.78, marginTop: '0.15rem' }}>
              {t('settings.authorRole')}
            </div>
            <div style={{ fontSize: '0.78rem', opacity: 0.7, marginTop: '0.2rem' }}>
              © {new Date().getFullYear()} {t('footer.author')}. {t('footer.copyright')}
            </div>
          </div>
          <a
            href="https://github.com/frontdevuz/weather"
            target="_blank"
            rel="noreferrer"
            style={{ textDecoration: 'none' }}
          >
            <PillButton type="button" $size="sm" $active>
              {t('settings.sourceCode')} ↗
            </PillButton>
          </a>
        </FieldRow>
      </GlassCard>
    </div>
  );
}
