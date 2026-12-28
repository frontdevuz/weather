import { Bookmark, Check, Shirt, Sparkles } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import styled from 'styled-components';
import { usePreferences } from '../../context/PreferencesContext.jsx';
import { useWeather } from '../../context/WeatherContext.jsx';
import { OUTFIT_STYLES } from '../../features/recommendations/clothingCatalog.js';
import { generateOutfitRecommendation } from '../../features/recommendations/outfitEngine.js';
import { ClothingIllustration } from '../common/ClothingIllustration.jsx';
import {
  Badge,
  GlassCard,
  PillButton,
  SectionHeader,
  SectionSubtitle,
  SectionTitle,
} from '../common/GlassCard.jsx';

const StyleTabs = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
  margin-bottom: 1rem;

  @media (max-width: 640px) {
    flex-wrap: nowrap;
    overflow-x: auto;
    padding-bottom: 0.3rem;
    scrollbar-width: none;
    -webkit-overflow-scrolling: touch;

    &::-webkit-scrollbar {
      display: none;
    }

    button {
      flex-shrink: 0;
      white-space: nowrap;
    }
  }
`;

const SummaryBox = styled.div`
  padding: 0.85rem 1rem;
  border-radius: var(--radius-md);
  background: linear-gradient(135deg, rgba(56, 189, 248, 0.14), rgba(168, 85, 247, 0.14));
  border: 1px solid ${({ theme }) => theme.colors.borderStrong};
  margin-bottom: 1rem;
  font-size: 0.9rem;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 0.65rem;
`;

const ItemsGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 0.85rem;

  @media (min-width: 680px) {
    grid-template-columns: repeat(2, 1fr);
  }
`;

const ItemCard = styled.article`
  display: flex;
  gap: 0.8rem;
  padding: 0.85rem;
  border-radius: var(--radius-md);
  background: ${({ theme }) => theme.colors.bgElevated};
  border: 1px solid ${({ theme }) => theme.colors.border};
  min-width: 0;

  @media (max-width: 360px) {
    flex-direction: column;
    align-items: flex-start;
  }
`;

const VisualFrame = styled.div`
  width: 58px;
  height: 58px;
  flex-shrink: 0;
  border-radius: var(--radius-sm);
  background: rgba(56, 189, 248, 0.08);
  border: 1px solid rgba(56, 189, 248, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
`;

export function SmartOutfitCard({ styleOverride = null, onStyleChange = null, compact = false }) {
  const { t } = useTranslation();
  const { saveOutfit } = usePreferences();
  const { location, weather } = useWeather();
  const [localStyle, setLocalStyle] = useState('casual');
  const [savedNotice, setSavedNotice] = useState(false);

  const activeStyle = styleOverride || localStyle;
  const setStyle = (s) => {
    if (onStyleChange) onStyleChange(s);
    else setLocalStyle(s);
  };

  const current = weather?.current;
  const today = weather?.daily?.[0];

  const recommendation = useMemo(() => {
    if (!current) return null;
    return generateOutfitRecommendation(
      {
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
      },
      activeStyle
    );
  }, [current, today, activeStyle]);

  if (!recommendation) return null;

  const displayedItems = compact ? recommendation.items.slice(0, 6) : recommendation.items;

  const handleSave = () => {
    saveOutfit({
      style: activeStyle,
      cityName: location.name,
      temperature: current.temperature,
      items: recommendation.items.map((i) => i.id),
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  return (
    <GlassCard aria-label={t('outfit.title')}>
      <SectionHeader>
        <div>
          <SectionTitle>
            <Shirt size={18} aria-hidden="true" />
            {t('outfit.title')}
          </SectionTitle>
          <SectionSubtitle>{t('outfit.subtitle', { city: location.name })}</SectionSubtitle>
        </div>

        <PillButton type="button" $size="sm" $active={savedNotice} onClick={handleSave}>
          {savedNotice ? <Check size={14} /> : <Bookmark size={14} />}
          {savedNotice ? t('outfit.savedOutfit') : t('outfit.saveOutfit')}
        </PillButton>
      </SectionHeader>

      <StyleTabs role="tablist" aria-label={t('outfit.compareStyles')}>
        {OUTFIT_STYLES.map((st) => (
          <PillButton
            key={st}
            type="button"
            role="tab"
            aria-selected={activeStyle === st}
            $size="sm"
            $active={activeStyle === st}
            onClick={() => setStyle(st)}
          >
            {t(`outfit.styles.${st}`)}
          </PillButton>
        ))}
      </StyleTabs>

      <SummaryBox>
        <Sparkles size={18} color="#38bdf8" style={{ flexShrink: 0 }} />
        <span>{t(recommendation.summaryKey)}</span>
      </SummaryBox>

      <ItemsGrid>
        {displayedItems.map((item) => (
          <ItemCard key={`${item.slot}-${item.id}`}>
            <VisualFrame>
              <ClothingIllustration itemId={item.id} color={item.color} accent={item.accent} size={42} />
            </VisualFrame>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.4rem', flexWrap: 'wrap' }}>
                <strong style={{ fontSize: '0.94rem' }}>{t(item.itemKey)}</strong>
                <Badge
                  $tone={
                    item.priority === 'essential'
                      ? 'danger'
                      : item.priority === 'recommended'
                        ? 'purple'
                        : 'info'
                  }
                >
                  {t(`outfit.priorities.${item.priority}`)}
                </Badge>
              </div>
              <div style={{ fontSize: '0.77rem', color: '#38bdf8', marginTop: 2 }}>
                {t(`outfit.slots.${item.slot}`)} • {t(item.reasonKey)}
              </div>
              <p style={{ margin: '0.32rem 0 0', fontSize: '0.81rem', opacity: 0.85, lineHeight: 1.4 }}>
                {t(item.explanationKey)}
              </p>
              {item.alternativeKey && (
                <div style={{ marginTop: '0.35rem', fontSize: '0.76rem', opacity: 0.72 }}>
                  {t('outfit.alternative')}: {t(item.alternativeKey)}
                </div>
              )}
            </div>
          </ItemCard>
        ))}
      </ItemsGrid>
    </GlassCard>
  );
}
