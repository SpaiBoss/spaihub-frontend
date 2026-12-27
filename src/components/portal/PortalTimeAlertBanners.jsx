import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { activeTimeThreshold, timeAlertStorageKey } from '../../utils/portalSessionAlerts';

export default function PortalTimeAlertBanners({ alertKey, endTime, packageType }) {
  const { t } = useTranslation('portal');
  const [message, setMessage] = useState(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (packageType === 'DATA_BASED' || !endTime || !alertKey) {
      setMessage(null);
      return undefined;
    }

    const evaluate = () => {
      const remainingMs = new Date(endTime).getTime() - Date.now();
      const th = activeTimeThreshold(remainingMs);
      if (!th) return;
      const sk = timeAlertStorageKey(alertKey, th);
      if (sessionStorage.getItem(sk)) return;
      sessionStorage.setItem(sk, '1');
      const msgKey = th === 600 ? 'timeAlert10m' : th === 300 ? 'timeAlert5m' : 'timeAlert1m';
      setMessage(t(msgKey));
    };

    evaluate();
    const id = setInterval(evaluate, 1000);
    return () => clearInterval(id);
  }, [alertKey, endTime, packageType, t]);

  if (dismissed || !message) return null;

  return (
    <div
      role="status"
      className="mb-4 flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-left text-sm text-amber-950"
    >
      <p className="flex-1 leading-relaxed">{message}</p>
      <button
        type="button"
        className="shrink-0 text-amber-800/70 hover:text-amber-950 font-medium text-xs"
        onClick={() => setDismissed(true)}
        aria-label={t('timeAlertDismiss')}
      >
        ×
      </button>
    </div>
  );
}