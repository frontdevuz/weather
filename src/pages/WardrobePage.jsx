import { Sparkles, Trash2 } from 'lucide-react';
import { lazy, Suspense, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import styled from 'styled-components';
import { ClothingIllustration } from '../components/common/ClothingIllustration.jsx';
import { Badge, GlassCard, PillButton, SectionHeader, SectionSubtitle, SectionTitle } from '../components/common/GlassCard.jsx';
import { DailyEssentialsCard } from '../components/essentials/DailyEssentialsCard.jsx';
import { SmartOutfitCard } from '../components/outfit/SmartOutfitCard.jsx';
import { usePreferences } from '../context/PreferencesContext.jsx';
import { useWeather } from '../context/WeatherContext.jsx';
import { CLOTHING_CATALOG } from '../features/recommendations/clothingCatalog.js';
import { generateAllStyleCombinations, generateOutfitRecommendation } from '../features/recommendations/outfitEngine.js';
import { formatTemperature } from '../utils/units.js';

const VirtualWardrobe3D = lazy(() =>
  import('../components/wardrobe/VirtualWardrobe3D.jsx').then((m) => ({
    default: m.VirtualWardrobe3D,
  }))
);

const GridTwo = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 1.25rem;

  @media (min-width: 980px) {
    grid-template-columns: 1fr 1.35fr;
    align-items: start;
  }
`;

const CompareGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 0.9rem;
`;

const StyleCard = styled.div`
  padding: 1rem;
  border-radius: var(--radius-md);
  background: ${({ theme }) => theme.colors.bgElevated};
  border: 1px solid ${({ $active, theme }) => ($active ? theme.colors.accentBlue : theme.colors.border)};
`;

const CatalogGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(132px, 1fr));
  gap: 0.65rem;

  @media (min-width: 640px) {
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
    gap: 0.75rem;
  }
`;

const CatalogTile = styled.div`
  padding: 0.85rem;
  border-radius: var(--radius-md);
  background: ${({ theme }) => theme.colors.bgElevated};
  border: 1px solid ${({ theme }) => theme.colors.border};
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 0.4rem;
`;

export function WardrobePage() {
  const { t } = useTranslation();
  const { prefs, removeSavedOutfit } = usePreferences();
  const { weather } = useWeather();
  const [selectedStyle, setSelectedStyle] = useState('casual');
  const [slotFilter, setSlotFilter] = useState('all');

  const current = weather?.current;
  const today = weather?.daily?.[0];

  const weatherInput = useMemo(() => {
    if (!current) return {};
    return {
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
    };
  }, [current, today]);

  const activeOutfit = useMemo(
    () => generateOutfitRecommendation(weatherInput, selectedStyle),
    [weatherInput, selectedStyle]
  );

  const allCombinations = useMemo(
    () => generateAllStyleCombinations(weatherInput),
    [weatherInput]
  );

  const catalogItems = useMemo(() => {
    const entries = Object.values(CLOTHING_CATALOG);
    if (slotFilter === 'all') return entries;
    return entries.filter((item) => item.slot === slotFilter);
  }, [slotFilter]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div>
        <h1 style={{ margin: '0 0 0.25rem', fontSize: 'clamp(1.32rem, 4.5vw, 1.65rem)' }}>{t('outfit.wardrobeTitle')}</h1>
        <p style={{ margin: 0, opacity: 0.78, fontSize: '0.92rem' }}>{t('outfit.wardrobeSubtitle')}</p>
      </div>

      <GridTwo>
        <GlassCard>
          <SectionHeader>
            <div>
              <SectionTitle>
                <Sparkles size={18} color="#a855f7" />
                {t(`outfit.styles.${selectedStyle}`)}
              </SectionTitle>
              <SectionSubtitle>{t(activeOutfit.summaryKey)}</SectionSubtitle>
            </div>
          </SectionHeader>

          <Suspense fallback={<div style={{ height: 330, display: 'grid', placeItems: 'center' }}>{t('status.loadingWeather')}</div>}>
            <VirtualWardrobe3D items={activeOutfit.items} reducedMotion={prefs.reducedMotion} />
          </Suspense>
        </GlassCard>

        <SmartOutfitCard styleOverride={selectedStyle} onStyleChange={setSelectedStyle} />
      </GridTwo>

      <GridTwo>
        <DailyEssentialsCard />

        <GlassCard>
          <SectionHeader>
            <SectionTitle>{t('outfit.savedOutfitsTitle')}</SectionTitle>
          </SectionHeader>

          {prefs.savedOutfits.length === 0 ? (
            <p style={{ margin: 0, opacity: 0.75, fontSize: '0.88rem' }}>{t('outfit.noSavedOutfits')}</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
              {prefs.savedOutfits.map((saved) => (
                <div
                  key={saved.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.75rem',
                    padding: '0.75rem 0.9rem',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--bg-elevated)',
                    border: '1px solid var(--border-color)',
                  }}
                >
                  <div>
                    <strong>
                      {t(`outfit.styles.${saved.style}`)} — {saved.cityName} (
                      {formatTemperature(saved.temperature, prefs.units.temperature)})
                    </strong>
                    <div style={{ fontSize: '0.78rem', opacity: 0.78, marginTop: 3 }}>
                      {(saved.items || []).map((id) => t(`outfit.items.${id}`)).join(' • ')}
                    </div>
                  </div>
                  <PillButton
                    type="button"
                    $size="sm"
                    onClick={() => removeSavedOutfit(saved.id)}
                    aria-label={t('travel.removeCity')}
                  >
                    <Trash2 size={14} />
                  </PillButton>
                </div>
              ))}
            </div>
          )}
        </GlassCard>
      </GridTwo>

      <GlassCard>
        <SectionHeader>
          <SectionTitle>{t('outfit.compareStyles')}</SectionTitle>
        </SectionHeader>
        <CompareGrid>
          {allCombinations.map((combo) => (
            <StyleCard key={combo.style} $active={combo.style === selectedStyle}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <strong>{t(`outfit.styles.${combo.style}`)}</strong>
                <PillButton
                  type="button"
                  $size="sm"
                  $active={combo.style === selectedStyle}
                  onClick={() => setSelectedStyle(combo.style)}
                >
                  3D
                </PillButton>
              </div>
              <ul style={{ margin: 0, paddingLeft: '1.1rem', fontSize: '0.82rem', lineHeight: 1.55 }}>
                {combo.items.slice(0, 5).map((item) => (
                  <li key={`${combo.style}-${item.id}`}>{t(item.itemKey)}</li>
                ))}
              </ul>
            </StyleCard>
          ))}
        </CompareGrid>
      </GlassCard>

      <GlassCard>
        <SectionHeader>
          <SectionTitle>{t('outfit.wardrobeTitle')}</SectionTitle>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
            {['all', 'upper', 'lower', 'footwear', 'accessory', 'care'].map((slot) => (
              <PillButton
                key={slot}
                type="button"
                $size="sm"
                $active={slotFilter === slot}
                onClick={() => setSlotFilter(slot)}
              >
                {slot === 'all' ? 'All' : t(`outfit.slots.${slot}`)}
              </PillButton>
            ))}
          </div>
        </SectionHeader>

        <CatalogGrid>
          {catalogItems.map((item) => (
            <CatalogTile key={item.id}>
              <ClothingIllustration itemId={item.id} color={item.color} accent={item.accent} size={44} />
              <strong style={{ fontSize: '0.84rem' }}>{t(`outfit.items.${item.id}`)}</strong>
              <Badge>{t(`outfit.slots.${item.slot}`)}</Badge>
            </CatalogTile>
          ))}
        </CatalogGrid>
      </GlassCard>
    </div>
  );
}
