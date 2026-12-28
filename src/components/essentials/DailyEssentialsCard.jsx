import { Briefcase, RotateCcw } from 'lucide-react';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import styled from 'styled-components';
import { usePreferences } from '../../context/PreferencesContext.jsx';
import { useWeather } from '../../context/WeatherContext.jsx';
import { generateDailyEssentials } from '../../features/recommendations/outfitEngine.js';
import { ClothingIllustration } from '../common/ClothingIllustration.jsx';
import {
  Badge,
  GlassCard,
  PillButton,
  SectionHeader,
  SectionSubtitle,
  SectionTitle,
} from '../common/GlassCard.jsx';

const Checklist = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
`;

const CheckRow = styled.li`
  label {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 0.72rem 0.9rem;
    border-radius: var(--radius-md);
    background: ${({ theme }) => theme.colors.bgElevated};
    border: 1px solid
      ${({ $checked, theme }) => ($checked ? theme.colors.success : theme.colors.border)};
    cursor: pointer;
    opacity: ${({ $checked }) => ($checked ? 0.72 : 1)};
    transition: opacity 0.16s ease, border-color 0.16s ease;
  }

  input[type='checkbox'] {
    width: 18px;
    height: 18px;
    accent-color: #38bdf8;
    cursor: pointer;
  }
`;

export function DailyEssentialsCard() {
  const { t } = useTranslation();
  const { prefs, toggleEssentialItem, resetEssentialsChecklist } = usePreferences();
  const { weather } = useWeather();

  const current = weather?.current;
  const today = weather?.daily?.[0];

  const essentials = useMemo(() => {
    if (!current) return [];
    return generateDailyEssentials({
      temperature: current.temperature,
      apparentTemperature: current.apparentTemperature,
      tempMin: today?.tempMin ?? current.temperature - 3,
      tempMax: today?.tempMax ?? current.temperature + 3,
      windSpeed: current.windSpeed,
      windGusts: current.windGusts,
      precipitationProbability: current.precipitationProbability ?? today?.precipitationProbabilityMax ?? 0,
      rain: current.rain,
      precipitation: current.precipitation,
      snowfall: current.snowfall,
      uvIndex: current.uvIndex,
      weatherCode: current.weatherCode,
      isDay: current.isDay,
    });
  }, [current, today]);

  if (!essentials.length) return null;

  return (
    <GlassCard aria-label={t('outfit.essentialsTitle')}>
      <SectionHeader>
        <div>
          <SectionTitle>
            <Briefcase size={18} aria-hidden="true" />
            {t('outfit.essentialsTitle')}
          </SectionTitle>
          <SectionSubtitle>{t('outfit.essentialsSubtitle')}</SectionSubtitle>
        </div>

        <PillButton type="button" $size="sm" onClick={resetEssentialsChecklist}>
          <RotateCcw size={14} />
          {t('outfit.resetChecklist')}
        </PillButton>
      </SectionHeader>

      <Checklist>
        {essentials.map((item) => {
          const checked = Boolean(prefs.checkedEssentials[item.id]);
          return (
            <CheckRow key={item.id} $checked={checked}>
              <label>
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleEssentialItem(item.id)}
                />
                <ClothingIllustration itemId={item.id} size={32} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      fontWeight: 700,
                      fontSize: '0.9rem',
                      textDecoration: checked ? 'line-through' : 'none',
                    }}
                  >
                    {t(item.itemKey)}
                  </div>
                  <div style={{ fontSize: '0.78rem', opacity: 0.78 }}>{t(item.reasonKey)}</div>
                </div>
                <Badge $tone={item.priority === 'essential' ? 'danger' : 'info'}>
                  {t(`outfit.priorities.${item.priority}`)}
                </Badge>
              </label>
            </CheckRow>
          );
        })}
      </Checklist>
    </GlassCard>
  );
}
