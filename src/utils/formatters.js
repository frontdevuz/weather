const LOCALE_MAP = {
  en: 'en-US',
  uz: 'uz-Latn-UZ',
  ru: 'ru-RU',
};

export function resolveIntlLocale(lang = 'en') {
  return LOCALE_MAP[lang] || 'en-US';
}

export function formatLocalTime(isoString, lang = 'en', timeZone = undefined, options = {}) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  try {
    return new Intl.DateTimeFormat(resolveIntlLocale(lang), {
      hour: '2-digit',
      minute: '2-digit',
      ...(timeZone ? { timeZone } : {}),
      ...options,
    }).format(date);
  } catch {
    return new Intl.DateTimeFormat(resolveIntlLocale(lang), {
      hour: '2-digit',
      minute: '2-digit',
      ...options,
    }).format(date);
  }
}

export function formatLocalDate(isoString, lang = 'en', timeZone = undefined, options = {}) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  try {
    return new Intl.DateTimeFormat(resolveIntlLocale(lang), {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      ...(timeZone ? { timeZone } : {}),
      ...options,
    }).format(date);
  } catch {
    return new Intl.DateTimeFormat(resolveIntlLocale(lang), {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      ...options,
    }).format(date);
  }
}

export function formatNumber(value, lang = 'en', maxFractionDigits = 1) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return '—';
  return new Intl.NumberFormat(resolveIntlLocale(lang), {
    maximumFractionDigits: maxFractionDigits,
  }).format(Number(value));
}

export function formatDurationSeconds(seconds) {
  if (!Number.isFinite(Number(seconds))) return '—';
  const totalMins = Math.round(Number(seconds) / 60);
  const hours = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  return `${hours}h ${mins}m`;
}

export function countryCodeToFlag(countryCode) {
  if (!countryCode || typeof countryCode !== 'string' || countryCode.length !== 2) return '🌍';
  const code = countryCode.toUpperCase();
  return String.fromCodePoint(...[...code].map((ch) => 127397 + ch.charCodeAt(0)));
}
