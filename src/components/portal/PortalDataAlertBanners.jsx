import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { dataAlertStorageKey } from '../../utils/portalSessionAlerts';

const THRESHOLDS = [80, 95];

export default function PortalDataAlertBanners({
  alertKey,
  packageType,
  usageBytesSeen,
  dataCapMb,
}) {
  const { t } = useTranslation('portal');
  const [message, setMessage] = useState(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (packageType !== 'DATA_BASED' || !dataCapMb || !usageBytesSeen || !alertKey) {
      setMessage(null);
      return undefined;
    }
    const capBytes = dataCapMb * 1024 * 1024;
    const used = Number(usageBytesSeen);
    if (!Number.isFinite(used) || capBytes <= 0) return undefined;
    const pct = (used / capBytes) * 100;
    for (const th of THRESHOLDS) {
      if (pct < th) continue;
      const sk = dataAlertStorageKey(alertKey, th);
      if (sessionStorage.getItem(sk)) continue;
      sessionStorage.setItem(sk, '1');
      setMessage(th >= 95 ? t('dataAlert95') : t('dataAlert80'));
      break;
    }
    return undefined;
  }, [alertKey, packageType, usageBytesSeen, dataCapMb, t]);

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