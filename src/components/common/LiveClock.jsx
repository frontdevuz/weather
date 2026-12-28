import { useEffect, useState } from 'react';
import styled from 'styled-components';
import { resolveIntlLocale } from '../../utils/formatters.js';

const ClockPill = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 0.42rem;
  font-family: var(--font-mono);
  font-size: 0.78rem;
  font-weight: 600;
  color: #f8fafc;
  background: rgba(15, 23, 42, 0.52);
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: 999px;
  padding: 0.24rem 0.65rem;
  white-space: nowrap;
`;

const LiveDot = styled.span`
  width: 7px;
  height: 7px;
  border-radius: 999px;
  background: #4ade80;
  box-shadow: 0 0 8px #4ade80;
  animation: weatherly-pulse 2s ease-in-out infinite;
  flex-shrink: 0;
`;

function formatNow(lang, timeZone) {
  const now = new Date();
  const locale = resolveIntlLocale(lang);
  try {
    return new Intl.DateTimeFormat(locale, {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
      ...(timeZone && timeZone !== 'auto' ? { timeZone } : {}),
    }).format(now);
  } catch {
    return new Intl.DateTimeFormat(locale, {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(now);
  }
}

export function LiveClock({ lang = 'en', timeZone = undefined, liveLabel = 'LIVE' }) {
  const [timeText, setTimeText] = useState(() => formatNow(lang, timeZone));

  useEffect(() => {
    setTimeText(formatNow(lang, timeZone));
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        setTimeText(formatNow(lang, timeZone));
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [lang, timeZone]);

  return (
    <ClockPill aria-live="off">
      <LiveDot aria-hidden="true" />
      <span>{liveLabel}</span>
      <span style={{ opacity: 0.45 }}>•</span>
      <span>{timeText}</span>
    </ClockPill>
  );
}
