import { describe, expect, it } from 'vitest';
import {
  generateAllStyleCombinations,
  generateDailyEssentials,
  generateOutfitRecommendation,
} from '../../features/recommendations/outfitEngine.js';

describe('Smart Outfit Advisor Engine', () => {
  it('recommends breathable clothing, sunglasses, and sunscreen for hot + high UV', () => {
    const rec = generateOutfitRecommendation(
      {
        temperature: 34,
        apparentTemperature: 35,
        windSpeed: 8,
        precipitationProbability: 5,
        uvIndex: 9,
        weatherCode: 0,
        isDay: true,
      },
      'casual'
    );

    const ids = rec.items.map((i) => i.id);
    expect(ids).toContain('tshirt');
    expect(ids).toContain('shorts');
    expect(ids).toContain('sunglasses');
    expect(ids).toContain('sunscreen');
    expect(ids).not.toContain('insulatedCoat');
  });

  it('adds wind-resistant layer when moderate temperature has strong wind', () => {
    const rec = generateOutfitRecommendation(
      {
        temperature: 17,
        apparentTemperature: 15,
        windSpeed: 34,
        windGusts: 45,
        precipitationProbability: 10,
        uvIndex: 3,
        weatherCode: 2,
      },
      'casual'
    );

    const ids = rec.items.map((i) => i.id);
    expect(ids).toContain('lightJacket');
  });

  it('recommends waterproof footwear and raincoat for rainy outdoor conditions without shorts', () => {
    const rec = generateOutfitRecommendation(
      {
        temperature: 15,
        apparentTemperature: 14,
        windSpeed: 22,
        precipitationProbability: 85,
        rain: 4.5,
        weatherCode: 63,
      },
      'outdoor'
    );

    const ids = rec.items.map((i) => i.id);
    expect(ids).toContain('raincoat');
    expect(ids).toContain('waterproofFootwear');
    expect(ids).not.toContain('shorts');
    expect(ids).not.toContain('sandals');
  });

  it('recommends thermal layer, insulated coat, waterproof boots, gloves, and scarf in freezing snow', () => {
    const rec = generateOutfitRecommendation(
      {
        temperature: -8,
        apparentTemperature: -14,
        windSpeed: 26,
        snowfall: 3.5,
        weatherCode: 75,
      },
      'casual'
    );

    const ids = rec.items.map((i) => i.id);
    expect(ids).toContain('thermalLayer');
    expect(ids).toContain('insulatedCoat');
    expect(ids).toContain('thermalTrousers');
    expect(ids).toContain('waterproofFootwear');
    expect(ids).toContain('gloves');
    expect(ids).toContain('scarf');
  });

  it('generates all 6 outfit styles and daily essentials cleanly', () => {
    const combos = generateAllStyleCombinations({ temperature: 20, uvIndex: 4 });
    expect(combos).toHaveLength(6);

    const essentials = generateDailyEssentials({
      temperature: 22,
      precipitationProbability: 75,
      rain: 3,
      uvIndex: 6,
      isDay: true,
    });
    const carryIds = essentials.map((e) => e.id);
    expect(carryIds).toContain('umbrella');
    expect(carryIds).toContain('sunglasses');
    expect(carryIds).toContain('sunscreen');
  });
});
