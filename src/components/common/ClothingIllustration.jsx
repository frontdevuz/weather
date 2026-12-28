/**
 * Consistent vector clothing & accessory illustrations for the Smart Outfit Advisor
 * and 3D Virtual Wardrobe catalog.
 */
export function ClothingIllustration({ itemId, color = '#38bdf8', accent = '#bae6fd', size = 44 }) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 64 64',
    fill: 'none',
    'aria-hidden': true,
  };

  switch (itemId) {
    case 'tshirt':
    case 'thermalLayer':
      return (
        <svg {...common}>
          <path
            d="M20 12l6 4c3.5 2 8.5 2 12 0l6-4 10 8-5 10-6-3v25H21V27l-6 3-5-10 10-8z"
            fill={color}
            fillOpacity="0.88"
            stroke={accent}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'shirt':
      return (
        <svg {...common}>
          <path
            d="M21 12l11 6 11-6 11 8-4 12-6-2v22H20V30l-6 2-4-12 11-8z"
            fill={color}
            fillOpacity="0.9"
            stroke={accent}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path d="M32 18v34" stroke={accent} strokeWidth="2" strokeDasharray="3 3" />
        </svg>
      );
    case 'hoodie':
    case 'sweater':
      return (
        <svg {...common}>
          <path
            d="M22 14c2-4 18-4 20 0l12 9-4 24-7-1v8H21v-8l-7 1-4-24 12-9z"
            fill={color}
            fillOpacity="0.88"
            stroke={accent}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path d="M24 38h16v9H24z" fill={accent} fillOpacity="0.24" rx="2" />
        </svg>
      );
    case 'lightJacket':
    case 'winterJacket':
    case 'insulatedCoat':
    case 'raincoat':
      return (
        <svg {...common}>
          <path
            d="M22 10l10 5 10-5 12 10-3 26-7-1v10H20V45l-7 1-3-26 12-10z"
            fill={color}
            fillOpacity="0.92"
            stroke={accent}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path d="M32 15v40" stroke={accent} strokeWidth="2.4" />
        </svg>
      );
    case 'shorts':
      return (
        <svg {...common}>
          <path
            d="M16 14h32l4 24-13 2-7-14-7 14-13-2 4-24z"
            fill="#3b82f6"
            fillOpacity="0.82"
            stroke="#93c5fd"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'jeans':
    case 'trousers':
    case 'thermalTrousers':
      return (
        <svg {...common}>
          <path
            d="M18 10h28l4 44-12 1-6-26-6 26-12-1 4-44z"
            fill={itemId === 'jeans' ? '#1d4ed8' : '#334155'}
            fillOpacity="0.9"
            stroke="#93c5fd"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'sneakers':
    case 'sandals':
    case 'boots':
    case 'waterproofFootwear':
      return (
        <svg {...common}>
          <path
            d="M14 40c2-8 6-18 10-20l10 4c4 6 12 8 18 10 2 2 2 10-2 12H16c-3 0-3-4-2-6z"
            fill={itemId === 'waterproofFootwear' ? '#0284c7' : '#475569'}
            stroke="#bae6fd"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path d="M13 47h38" stroke="#e2e8f0" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'umbrella':
      return (
        <svg {...common}>
          <path
            d="M10 32c0-12 10-20 22-20s22 8 22 20H10z"
            fill="#6366f1"
            stroke="#c7d2fe"
            strokeWidth="2.4"
          />
          <path
            d="M32 32v17c0 4-6 4-6 0"
            stroke="#e2e8f0"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'sunglasses':
      return (
        <svg {...common}>
          <rect x="8" y="24" width="20" height="14" rx="5" fill="#0f172a" stroke="#fbbf24" strokeWidth="2.5" />
          <rect x="36" y="24" width="20" height="14" rx="5" fill="#0f172a" stroke="#fbbf24" strokeWidth="2.5" />
          <path d="M28 29h8" stroke="#fbbf24" strokeWidth="2.5" />
        </svg>
      );
    case 'scarf':
      return (
        <svg {...common}>
          <rect x="16" y="16" width="32" height="13" rx="6" fill="#a855f7" stroke="#e9d5ff" strokeWidth="2.3" />
          <path d="M22 29v22h10V29M34 29v16h10V29" fill="#9333ea" stroke="#e9d5ff" strokeWidth="2.2" />
        </svg>
      );
    case 'gloves':
      return (
        <svg {...common}>
          <path
            d="M18 24v-8a4 4 0 018 0v8m0-10a4 4 0 018 0v10m0-8a4 4 0 018 0v20a10 10 0 01-10 10H24a10 10 0 01-10-10V26a4 4 0 014-2z"
            fill="#0ea5e9"
            fillOpacity="0.85"
            stroke="#bae6fd"
            strokeWidth="2.4"
          />
        </svg>
      );
    case 'cap':
    case 'hat':
      return (
        <svg {...common}>
          <path d="M14 34c0-11 8-18 18-18s18 7 18 18H14z" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="2.4" />
          <path d="M10 34h44" stroke="#e0f2fe" strokeWidth="3.2" strokeLinecap="round" />
        </svg>
      );
    case 'sunscreen':
    case 'sunProtection':
      return (
        <svg {...common}>
          <rect x="20" y="18" width="24" height="34" rx="6" fill="#fbbf24" fillOpacity="0.88" stroke="#fef3c7" strokeWidth="2.4" />
          <rect x="25" y="10" width="14" height="8" rx="2" fill="#f97316" />
          <circle cx="32" cy="35" r="6" fill="#fffbeb" />
        </svg>
      );
    case 'waterBottle':
      return (
        <svg {...common}>
          <rect x="22" y="18" width="20" height="34" rx="6" fill="#38bdf8" fillOpacity="0.82" stroke="#e0f2fe" strokeWidth="2.4" />
          <rect x="26" y="10" width="12" height="8" rx="2" fill="#0284c7" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <rect x="16" y="16" width="32" height="32" rx="10" fill={color} fillOpacity="0.8" stroke={accent} strokeWidth="2.4" />
        </svg>
      );
  }
}
