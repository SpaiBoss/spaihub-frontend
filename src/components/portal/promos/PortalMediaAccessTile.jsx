import { useTranslation } from 'react-i18next';
import { Tv } from 'lucide-react';

/**
 * Phase 3 — Access ready CTA for media entitlement.
 */
export default function PortalMediaAccessTile({
  accessClass,
  mediaDisplayName,
  mediaEndpointUrl,
  accentColor,
}) {
  const { t } = useTranslation('portal');
  if (!accessClass || accessClass === 'INTERNET_ONLY') return null;
  if (!mediaEndpointUrl) return null;

  const accentStyle = accentColor ? { backgroundColor: accentColor } : undefined;
  const label = mediaDisplayName || t('promos.mediaDefaultName');

  return (
    <div className="mt-5 text-left rounded-xl border border-brand/25 bg-brand/[0.06] p-4">
      {accessClass === 'MEDIA_ONLY' ? (
        <p className="text-xs text-navy/55 mb-2">{t('promos.mediaOnlyHint')}</p>
      ) : null}
      <a
        href={mediaEndpointUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center justify-center gap-2 w-full py-3 rounded-lg text-sm font-semibold text-white bg-brand hover:opacity-95"
        style={accentStyle}
      >
        <Tv className="w-4 h-4" />
        {t('promos.openMedia', { name: label })}
      </a>
    </div>
  );
}