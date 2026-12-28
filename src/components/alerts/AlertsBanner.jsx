import { AlertTriangle, Bell, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import styled from 'styled-components';
import { usePreferences } from '../../context/PreferencesContext.jsx';
import { useWeather } from '../../context/WeatherContext.jsx';
import { Badge, PillButton } from '../common/GlassCard.jsx';

const BannerStack = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
`;

const AlertBox = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.85rem;
  padding: 0.85rem 1.1rem;
  border-radius: var(--radius-md);
  background: ${({ $severity }) =>
    $severity === 'high' || $severity === 'red'
      ? 'rgba(239, 68, 68, 0.16)'
      : 'rgba(245, 158, 11, 0.14)'};
  border: 1px solid
    ${({ $severity }) =>
      $severity === 'high' || $severity === 'red'
        ? 'rgba(239, 68, 68, 0.4)'
        : 'rgba(245, 158, 11, 0.38)'};
`;

export function AlertsBanner({ externalAlerts = [] }) {
  const { t } = useTranslation();
  const { prefs, dismissAlert, updateSetting } = usePreferences();
  const { advisories } = useWeather();

  const merged = [
    ...advisories,
    ...externalAlerts.filter((a) => !prefs.dismissedAlertIds.includes(a.id)),
  ];

  const requestNotificationPermission = async () => {
    if (typeof Notification === 'undefined') return;
    const perm = await Notification.requestPermission();
    if (perm === 'granted') {
      updateSetting('notificationsEnabled', true);
    }
  };

  const notifUnsupported = typeof Notification === 'undefined';
  const notifDenied = !notifUnsupported && Notification.permission === 'denied';
  const notifGranted = !notifUnsupported && Notification.permission === 'granted' && prefs.notificationsEnabled;

  return (
    <BannerStack>
      {merged.map((alert) => (
        <AlertBox key={alert.id} $severity={alert.severity} role="alert">
          <div style={{ display: 'flex', gap: '0.7rem', alignItems: 'flex-start' }}>
            <AlertTriangle size={18} color="#fbbf24" style={{ marginTop: 2, flexShrink: 0 }} />
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                <strong style={{ fontSize: '0.92rem' }}>
                  {alert.titleKey ? t(alert.titleKey, alert.params) : alert.title}
                </strong>
                <Badge $tone={alert.severity === 'high' ? 'danger' : 'warn'}>{alert.provider}</Badge>
              </div>
              <p style={{ margin: '0.22rem 0 0', fontSize: '0.83rem', opacity: 0.9 }}>
                {alert.descriptionKey ? t(alert.descriptionKey, alert.params) : alert.description}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => dismissAlert(alert.id)}
            aria-label={t('alerts.dismiss')}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'inherit',
              cursor: 'pointer',
              padding: 4,
            }}
          >
            <X size={16} />
          </button>
        </AlertBox>
      ))}

      {!notifUnsupported && !notifGranted && (
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <PillButton
            type="button"
            $size="sm"
            disabled={notifDenied}
            onClick={requestNotificationPermission}
          >
            <Bell size={14} />
            {notifDenied ? t('alerts.browserDenied') : t('alerts.enableBrowser')}
          </PillButton>
        </div>
      )}
    </BannerStack>
  );
}
