import { mapWeatherCode } from '../../constants/weatherCodes.js';
import { CLOTHING_CATALOG, OUTFIT_STYLES } from './clothingCatalog.js';

/**
 * Deterministic Smart Outfit Advisor Engine.
 * Evaluates multi-factor weather combinations (apparent temp, wind, precipitation,
 * snowfall, UV index, humidity, diurnal swing) without conflicting items.
 */
export function generateOutfitRecommendation(weatherInput = {}, style = 'casual') {
  const {
    temperature = 18,
    apparentTemperature = temperature,
    tempMin = temperature - 4,
    tempMax = temperature + 4,
    windSpeed = 10,
    windGusts = 15,
    precipitationProbability = 0,
    rain = 0,
    precipitation = 0,
    snowfall = 0,
    uvIndex = 3,
    weatherCode = 0,
    isDay = true,
  } = weatherInput;

  const effectiveTemp = Number(apparentTemperature ?? temperature ?? 18);
  const actualTemp = Number(temperature ?? effectiveTemp);
  const effectiveWind = Math.max(Number(windSpeed || 0), Number(windGusts || 0) * 0.75);
  const precipMm = Math.max(Number(rain || 0), Number(precipitation || 0));
  const snowCm = Number(snowfall || 0);
  const rainProb = Number(precipitationProbability || 0);
  const uv = Number(uvIndex || 0);
  const codeInfo = mapWeatherCode(weatherCode);

  const isSnowing = snowCm > 0.1 || codeInfo.precipType === 'snow';
  const isRaining = !isSnowing && (precipMm >= 0.3 || rainProb >= 45 || codeInfo.precipType === 'rain');
  const isWindy = effectiveWind >= 28;
  const isVeryWindy = effectiveWind >= 42;
  const isHighUv = isDay && uv >= 6;
  const isModerateUv = isDay && uv >= 3;
  const isHot = effectiveTemp >= 27;
  const isWarm = effectiveTemp >= 21 && effectiveTemp < 27;
  const isMild = effectiveTemp >= 14 && effectiveTemp < 21;
  const isCool = effectiveTemp >= 6 && effectiveTemp < 14;
  const isCold = effectiveTemp >= -2 && effectiveTemp < 6;
  const isFreezing = effectiveTemp < -2;
  const diurnalSwing = Number(tempMax) - Number(tempMin);

  const items = [];
  const addItem = (catalogId, { priority = 'recommended', reasonKey, explanationKey, alternativeId = null }) => {
    const def = CLOTHING_CATALOG[catalogId];
    if (!def) return;
    items.push({
      id: catalogId,
      slot: def.slot,
      itemKey: `outfit.items.${catalogId}`,
      reasonKey,
      explanationKey,
      priority,
      alternativeId,
      alternativeKey: alternativeId ? `outfit.items.${alternativeId}` : null,
      color: def.color,
      accent: def.accent,
    });
  };

  // 1. UPPER BODY (deterministic thermal + wind + style resolution)
  if (isFreezing || (isCold && isSnowing)) {
    addItem('thermalLayer', {
      priority: 'essential',
      reasonKey: 'outfit.reasons.freezingBase',
      explanationKey: 'outfit.explanations.thermalBase',
      alternativeId: 'sweater',
    });
    addItem('insulatedCoat', {
      priority: 'essential',
      reasonKey: 'outfit.reasons.freezingOuter',
      explanationKey: 'outfit.explanations.insulatedCoat',
      alternativeId: 'winterJacket',
    });
  } else if (isCold) {
    addItem(style === 'formal' ? 'insulatedCoat' : 'winterJacket', {
      priority: 'essential',
      reasonKey: 'outfit.reasons.coldOuter',
      explanationKey: 'outfit.explanations.winterJacket',
      alternativeId: 'sweater',
    });
    if (isWindy || style === 'outdoor') {
      addItem('sweater', {
        priority: 'recommended',
        reasonKey: 'outfit.reasons.layeredWarmth',
        explanationKey: 'outfit.explanations.sweaterLayer',
        alternativeId: 'hoodie',
      });
    }
  } else if (isCool) {
    if (isWindy || style === 'outdoor' || style === 'sport') {
      addItem('lightJacket', {
        priority: 'essential',
        reasonKey: isWindy ? 'outfit.reasons.windChillLayer' : 'outfit.reasons.coolOuter',
        explanationKey: 'outfit.explanations.lightJacket',
        alternativeId: 'hoodie',
      });
    } else {
      addItem(style === 'formal' ? 'sweater' : 'hoodie', {
        priority: 'essential',
        reasonKey: 'outfit.reasons.coolMid',
        explanationKey: 'outfit.explanations.midLayer',
        alternativeId: 'lightJacket',
      });
    }
  } else if (isMild) {
    if (isWindy || isRaining || diurnalSwing >= 10) {
      addItem('lightJacket', {
        priority: 'recommended',
        reasonKey: isWindy ? 'outfit.reasons.moderateWindLayer' : 'outfit.reasons.diurnalSwing',
        explanationKey: 'outfit.explanations.lightJacketMild',
        alternativeId: 'shirt',
      });
    } else {
      addItem(style === 'formal' ? 'shirt' : 'tshirt', {
        priority: 'essential',
        reasonKey: 'outfit.reasons.mildComfort',
        explanationKey: 'outfit.explanations.breathableBase',
        alternativeId: style === 'formal' ? 'sweater' : 'shirt',
      });
    }
  } else if (isWarm) {
    addItem(style === 'formal' ? 'shirt' : 'tshirt', {
      priority: 'essential',
      reasonKey: 'outfit.reasons.warmWeather',
      explanationKey: 'outfit.explanations.lightBreathable',
      alternativeId: 'shirt',
    });
  } else {
    // Hot
    addItem(style === 'formal' ? 'shirt' : 'tshirt', {
      priority: 'essential',
      reasonKey: isHighUv ? 'outfit.reasons.hotHighUv' : 'outfit.reasons.hotWeather',
      explanationKey: 'outfit.explanations.hotBreathable',
      alternativeId: null,
    });
  }

  // 2. LOWER BODY (never suggest shorts in rain/snow/cold/formal)
  if (isFreezing || (isCold && (isSnowing || isVeryWindy))) {
    addItem('thermalTrousers', {
      priority: 'essential',
      reasonKey: 'outfit.reasons.freezingLegs',
      explanationKey: 'outfit.explanations.thermalTrousers',
      alternativeId: 'trousers',
    });
  } else if (isCold || isCool || isRaining || style === 'formal') {
    addItem(style === 'formal' || style === 'minimalist' || style === 'outdoor' ? 'trousers' : 'jeans', {
      priority: 'essential',
      reasonKey: isRaining ? 'outfit.reasons.rainLegs' : 'outfit.reasons.coolLegs',
      explanationKey: 'outfit.explanations.fullLengthLower',
      alternativeId: style === 'formal' ? 'jeans' : 'trousers',
    });
  } else if (isHot && !isRaining && style !== 'formal') {
    addItem('shorts', {
      priority: 'essential',
      reasonKey: 'outfit.reasons.hotLegs',
      explanationKey: 'outfit.explanations.shorts',
      alternativeId: 'trousers',
    });
  } else {
    addItem(style === 'sport' && isWarm ? 'shorts' : style === 'formal' || style === 'minimalist' ? 'trousers' : 'jeans', {
      priority: 'essential',
      reasonKey: 'outfit.reasons.balancedLegs',
      explanationKey: 'outfit.explanations.balancedLower',
      alternativeId: 'trousers',
    });
  }

  // 3. FOOTWEAR (waterproof priority in rain/snow; never sandals in rain/cold/formal/sport)
  if (isSnowing || isFreezing || (isRaining && (style === 'outdoor' || precipMm >= 2.5 || rainProb >= 65))) {
    addItem('waterproofFootwear', {
      priority: 'essential',
      reasonKey: isSnowing ? 'outfit.reasons.snowFootwear' : 'outfit.reasons.wetFootwear',
      explanationKey: 'outfit.explanations.waterproofFootwear',
      alternativeId: 'boots',
    });
  } else if (isCold) {
    addItem('boots', {
      priority: 'essential',
      reasonKey: 'outfit.reasons.coldFootwear',
      explanationKey: 'outfit.explanations.boots',
      alternativeId: 'sneakers',
    });
  } else if (isHot && !isRaining && (style === 'casual' || style === 'travel') && actualTemp >= 28) {
    addItem('sandals', {
      priority: 'recommended',
      reasonKey: 'outfit.reasons.hotFootwear',
      explanationKey: 'outfit.explanations.sandals',
      alternativeId: 'sneakers',
    });
  } else {
    addItem('sneakers', {
      priority: 'essential',
      reasonKey: 'outfit.reasons.allDayFootwear',
      explanationKey: 'outfit.explanations.sneakers',
      alternativeId: 'boots',
    });
  }

  // 4. ACCESSORIES (rain, wind, cold, sun)
  if (isRaining) {
    if (style === 'outdoor' || style === 'sport' || isWindy) {
      addItem('raincoat', {
        priority: 'essential',
        reasonKey: isWindy ? 'outfit.reasons.windyRain' : 'outfit.reasons.outdoorRain',
        explanationKey: 'outfit.explanations.raincoat',
        alternativeId: 'umbrella',
      });
    } else {
      addItem('umbrella', {
        priority: 'essential',
        reasonKey: 'outfit.reasons.rainExpected',
        explanationKey: 'outfit.explanations.umbrella',
        alternativeId: 'raincoat',
      });
    }
    if (style === 'travel' || style === 'outdoor') {
      addItem('waterproofBag', {
        priority: 'recommended',
        reasonKey: 'outfit.reasons.protectGear',
        explanationKey: 'outfit.explanations.waterproofBag',
      });
    }
  }

  if (isFreezing || isCold || (isCool && isVeryWindy)) {
    addItem('scarf', {
      priority: isFreezing ? 'essential' : 'recommended',
      reasonKey: 'outfit.reasons.windColdNeck',
      explanationKey: 'outfit.explanations.scarf',
    });
    if (isFreezing || effectiveTemp <= 2) {
      addItem('gloves', {
        priority: 'essential',
        reasonKey: 'outfit.reasons.freezingHands',
        explanationKey: 'outfit.explanations.gloves',
      });
      addItem('hat', {
        priority: 'essential',
        reasonKey: 'outfit.reasons.heatRetention',
        explanationKey: 'outfit.explanations.warmHat',
      });
    }
  }

  if (isHighUv || (isModerateUv && (isWarm || isHot))) {
    addItem('sunglasses', {
      priority: isHighUv ? 'essential' : 'recommended',
      reasonKey: 'outfit.reasons.uvGlare',
      explanationKey: 'outfit.explanations.sunglasses',
    });
    if (isHighUv && style !== 'formal') {
      addItem('cap', {
        priority: 'recommended',
        reasonKey: 'outfit.reasons.directSun',
        explanationKey: 'outfit.explanations.cap',
        alternativeId: 'hat',
      });
    }
  }

  // 5. PERSONAL CARE
  if (isHighUv || isModerateUv) {
    addItem('sunscreen', {
      priority: isHighUv ? 'essential' : 'recommended',
      reasonKey: 'outfit.reasons.uvExposure',
      explanationKey: 'outfit.explanations.sunscreen',
      alternativeId: 'sunProtection',
    });
  }

  if (isHot || isWarm || style === 'sport' || style === 'outdoor' || style === 'travel') {
    addItem('waterBottle', {
      priority: isHot ? 'essential' : 'recommended',
      reasonKey: isHot ? 'outfit.reasons.hydrationHeat' : 'outfit.reasons.hydrationActivity',
      explanationKey: 'outfit.explanations.waterBottle',
    });
  }

  if (isFreezing || isCold || isVeryWindy) {
    addItem('lipBalm', {
      priority: 'optional',
      reasonKey: 'outfit.reasons.coldDryAir',
      explanationKey: 'outfit.explanations.lipBalm',
    });
  }

  // Build concise summary key
  let summaryKey = 'outfit.summaries.comfortable';
  if (isFreezing || isSnowing) summaryKey = 'outfit.summaries.freezing';
  else if (isRaining) summaryKey = 'outfit.summaries.rainy';
  else if (isHot && isHighUv) summaryKey = 'outfit.summaries.hotUv';
  else if (isHot) summaryKey = 'outfit.summaries.hot';
  else if (isCold) summaryKey = 'outfit.summaries.cold';
  else if (isWindy) summaryKey = 'outfit.summaries.windy';

  return {
    style,
    summaryKey,
    metrics: {
      effectiveTemp: Math.round(effectiveTemp),
      actualTemp: Math.round(actualTemp),
      windSpeed: Math.round(effectiveWind),
      rainProb: Math.round(rainProb),
      uvIndex: Number(uv.toFixed(1)),
      isRaining,
      isSnowing,
      isWindy,
      isHighUv,
    },
    items,
  };
}

export function generateAllStyleCombinations(weatherInput) {
  return OUTFIT_STYLES.map((style) => generateOutfitRecommendation(weatherInput, style));
}

/**
 * Generates a focused Daily Carry Essentials checklist from weather conditions.
 */
export function generateDailyEssentials(weatherInput = {}) {
  const rec = generateOutfitRecommendation(weatherInput, 'travel');
  const carryIds = new Set([
    'umbrella',
    'sunglasses',
    'sunscreen',
    'waterBottle',
    'lightJacket',
    'winterJacket',
    'insulatedCoat',
    'raincoat',
    'gloves',
    'scarf',
    'hat',
    'cap',
    'waterproofBag',
    'lipBalm',
  ]);

  const essentials = rec.items
    .filter((item) => carryIds.has(item.id))
    .map((item) => ({
      id: item.id,
      itemKey: item.itemKey,
      reasonKey: item.reasonKey,
      explanationKey: item.explanationKey,
      priority: item.priority,
    }));

  // Ensure at least water bottle & weather-appropriate outer check is always surfaced cleanly
  if (essentials.length === 0) {
    essentials.push({
      id: 'waterBottle',
      itemKey: 'outfit.items.waterBottle',
      reasonKey: 'outfit.reasons.hydrationActivity',
      explanationKey: 'outfit.explanations.waterBottle',
      priority: 'recommended',
    });
  }

  return essentials;
}
