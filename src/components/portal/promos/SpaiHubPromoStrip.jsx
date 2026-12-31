import { useTranslation } from 'react-i18next';
import PromoOfferCard from '../../patterns/PromoOfferCard';
import { promoCtaHintKey, resolvePromoCta } from './promoUtils';

/**
 * Mandatory SpaiHub platform promos (services). Shown below main portal card.
 */
export default function SpaiHubPromoStrip({
  items = [],
  locationName,
  guestLabel,
  onPromoClick,
  messagingMode = 'captive',
}) {
  const { t } = useTranslation('portal');
  const active = items.filter((i) => i && i.isActive !== false).slice(0, 3);
  if (!active.length) return null;

  const guest = guestLabel || locationName;

  return (
    <section className="mt-5 pt-1" aria-label={t('promos.spaihubSection')}>
      <p className="text-[10px] font-medium text-navy/45 tracking-wide text-center mb-2">
        {t('promos.spaihubSection')}
      </p>
      <ul className="space-y-2">
        {active.map((item) => {
          const { href, interaction } = resolvePromoCta(item, {
            guestLabel: guest,
            kind: 'platform',
            messagingMode,
          });
          const hintKey = href ? promoCtaHintKey(interaction, 'platform') : null;
          return (
            <li key={item.id || item.title}>
              <PromoOfferCard
                title={item.title}
                subtitle={item.subtitle}
                imageUrl={item.imageUrl}
                imageKey={item.imageKey}
                metaLine={t('promos.bySpaihub')}
                href={href || undefined}
                onClick={() => onPromoClick?.({ kind: 'platform', id: item.id })}
                variant="platform"
                ctaHint={hintKey ? t(`promos.${hintKey}`) : undefined}
                fallbackLabel="S"
              />
            </li>
          );
        })}
      </ul>
    </section>
  );
}