import { useTranslation } from 'react-i18next';
import { promoImageSrc, resolvePromoHref } from './promoUtils';

/**
 * Mandatory SpaiHub platform promos (services). Shown below main portal card.
 */
export default function SpaiHubPromoStrip({ items = [], locationName, guestLabel, onPromoClick }) {
  const { t } = useTranslation('portal');
  const active = items.filter((i) => i && i.isActive !== false).slice(0, 3);
  if (!active.length) return null;

  return (
    <section className="mt-4" aria-label={t('promos.spaihubSection')}>
      <p className="text-xs font-medium text-navy/45 tracking-wide text-center mb-2">
        {t('promos.spaihubSection')}
      </p>
      <ul className="space-y-2">
        {active.map((item) => {
          const href = resolvePromoHref(item, {
            guestLabel: guestLabel || locationName,
            kind: 'platform',
          });
          const img = promoImageSrc(item.imageUrl || item.imageKey);
          const inner = (
            <>
              {img ? (
                <img
                  src={img}
                  alt=""
                  className="w-14 h-14 rounded-lg object-cover shrink-0 bg-surface-muted"
                />
              ) : (
                <div className="w-14 h-14 rounded-lg bg-brand/10 shrink-0 flex items-center justify-center text-brand text-lg font-bold">
                  S
                </div>
              )}
              <div className="min-w-0 text-left flex-1">
                <p className="text-sm font-semibold text-navy leading-snug">{item.title}</p>
                {item.subtitle ? (
                  <p className="text-xs text-navy/55 mt-0.5 line-clamp-2">{item.subtitle}</p>
                ) : null}
                <p className="text-[10px] text-navy/40 mt-1 uppercase tracking-wide">{t('promos.bySpaihub')}</p>
              </div>
            </>
          );
          if (href) {
            return (
              <li key={item.id || item.title}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => onPromoClick?.({ kind: 'platform', id: item.id })}
                  className="flex gap-3 p-3 rounded-xl border border-gray-200 bg-white hover:border-brand/30 transition-colors"
                >
                  {inner}
                </a>
              </li>
            );
          }
          return (
            <li key={item.id || item.title} className="flex gap-3 p-3 rounded-xl border border-gray-200 bg-white">
              {inner}
            </li>
          );
        })}
      </ul>
    </section>
  );
}