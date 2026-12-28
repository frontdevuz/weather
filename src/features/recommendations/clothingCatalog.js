/**
 * Curated Virtual Wardrobe Clothing Catalog.
 * Used deterministically by the Smart Outfit Advisor & 3D Virtual Wardrobe.
 */
export const CLOTHING_CATALOG = {
  // UPPER BODY
  tshirt: {
    id: 'tshirt',
    slot: 'upper',
    warmth: 1,
    waterproof: false,
    windproof: false,
    color: '#60a5fa',
    accent: '#dbeafe',
    styles: ['casual', 'sport', 'travel', 'minimalist'],
  },
  shirt: {
    id: 'shirt',
    slot: 'upper',
    warmth: 2,
    waterproof: false,
    windproof: false,
    color: '#e2e8f0',
    accent: '#94a3b8',
    styles: ['formal', 'casual', 'minimalist', 'travel'],
  },
  hoodie: {
    id: 'hoodie',
    slot: 'upper',
    warmth: 3,
    waterproof: false,
    windproof: false,
    color: '#6366f1',
    accent: '#a5b4fc',
    styles: ['casual', 'sport', 'travel'],
  },
  sweater: {
    id: 'sweater',
    slot: 'upper',
    warmth: 4,
    waterproof: false,
    windproof: false,
    color: '#8b5cf6',
    accent: '#ddd6fe',
    styles: ['casual', 'formal', 'minimalist'],
  },
  lightJacket: {
    id: 'lightJacket',
    slot: 'upper',
    warmth: 4,
    waterproof: false,
    windproof: true,
    color: '#38bdf8',
    accent: '#0284c7',
    styles: ['casual', 'travel', 'outdoor', 'sport', 'minimalist'],
  },
  winterJacket: {
    id: 'winterJacket',
    slot: 'upper',
    warmth: 6,
    waterproof: true,
    windproof: true,
    color: '#1e3a8a',
    accent: '#3b82f6',
    styles: ['casual', 'outdoor', 'travel', 'sport'],
  },
  insulatedCoat: {
    id: 'insulatedCoat',
    slot: 'upper',
    warmth: 8,
    waterproof: true,
    windproof: true,
    color: '#1e293b',
    accent: '#64748b',
    styles: ['formal', 'casual', 'minimalist', 'outdoor'],
  },
  thermalLayer: {
    id: 'thermalLayer',
    slot: 'upper',
    warmth: 5,
    waterproof: false,
    windproof: false,
    color: '#334155',
    accent: '#0ea5e9',
    styles: ['outdoor', 'sport', 'travel'],
  },

  // LOWER BODY
  shorts: {
    id: 'shorts',
    slot: 'lower',
    warmth: 1,
    waterproof: false,
    styles: ['casual', 'sport', 'travel'],
  },
  jeans: {
    id: 'jeans',
    slot: 'lower',
    warmth: 3,
    waterproof: false,
    styles: ['casual', 'travel', 'minimalist'],
  },
  trousers: {
    id: 'trousers',
    slot: 'lower',
    warmth: 4,
    waterproof: false,
    styles: ['formal', 'minimalist', 'casual', 'outdoor', 'travel'],
  },
  thermalTrousers: {
    id: 'thermalTrousers',
    slot: 'lower',
    warmth: 7,
    waterproof: true,
    styles: ['outdoor', 'sport', 'casual'],
  },

  // FOOTWEAR
  sandals: {
    id: 'sandals',
    slot: 'footwear',
    warmth: 1,
    waterproof: true,
    styles: ['casual', 'travel'],
  },
  sneakers: {
    id: 'sneakers',
    slot: 'footwear',
    warmth: 3,
    waterproof: false,
    styles: ['casual', 'sport', 'travel', 'minimalist', 'formal'],
  },
  boots: {
    id: 'boots',
    slot: 'footwear',
    warmth: 6,
    waterproof: false,
    styles: ['casual', 'formal', 'minimalist', 'outdoor'],
  },
  waterproofFootwear: {
    id: 'waterproofFootwear',
    slot: 'footwear',
    warmth: 6,
    waterproof: true,
    styles: ['outdoor', 'travel', 'casual', 'sport'],
  },

  // ACCESSORIES
  sunglasses: {
    id: 'sunglasses',
    slot: 'accessory',
    styles: ['casual', 'formal', 'sport', 'travel', 'outdoor', 'minimalist'],
  },
  umbrella: {
    id: 'umbrella',
    slot: 'accessory',
    styles: ['formal', 'casual', 'minimalist', 'travel'],
  },
  raincoat: {
    id: 'raincoat',
    slot: 'accessory',
    styles: ['outdoor', 'sport', 'travel', 'casual'],
  },
  scarf: {
    id: 'scarf',
    slot: 'accessory',
    styles: ['formal', 'casual', 'minimalist', 'outdoor'],
  },
  gloves: {
    id: 'gloves',
    slot: 'accessory',
    styles: ['outdoor', 'sport', 'casual', 'formal'],
  },
  cap: {
    id: 'cap',
    slot: 'accessory',
    styles: ['casual', 'sport', 'outdoor', 'travel'],
  },
  hat: {
    id: 'hat',
    slot: 'accessory',
    styles: ['casual', 'outdoor', 'formal', 'travel'],
  },
  waterproofBag: {
    id: 'waterproofBag',
    slot: 'accessory',
    styles: ['travel', 'outdoor', 'sport'],
  },

  // PERSONAL CARE
  sunscreen: {
    id: 'sunscreen',
    slot: 'care',
    styles: ['casual', 'formal', 'sport', 'travel', 'outdoor', 'minimalist'],
  },
  waterBottle: {
    id: 'waterBottle',
    slot: 'care',
    styles: ['sport', 'travel', 'outdoor', 'casual'],
  },
  lipBalm: {
    id: 'lipBalm',
    slot: 'care',
    styles: ['casual', 'formal', 'sport', 'travel', 'outdoor', 'minimalist'],
  },
  sunProtection: {
    id: 'sunProtection',
    slot: 'care',
    styles: ['outdoor', 'sport', 'travel', 'casual'],
  },
};

export const OUTFIT_STYLES = ['casual', 'formal', 'sport', 'travel', 'outdoor', 'minimalist'];
