import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import PromoOfferCard from './PromoOfferCard';
import { promoCtaHintKey, resolvePromoCta } from '../portal/promos/promoUtils';

/**
 * Owner promo carousel (max 3 slides).
 */
export default function PromoCarousel({
  slides = [],
  ownerBrandName,
  guestLabel,
  locationName,
  onPromoClick,
  messagingMode = 'captive',
  className = '',
}) {
  const { t } = useTranslation('portal');
  const list = slides.slice(0, 3);
  const [idx, setIdx] = useState(0);
  if (!list.length) return null;

  const slide = list[idx] ?? list[0];
  const guestName = guestLabel || ownerBrandName?.trim() || locationName;
  const { href, interaction } = resolvePromoCta(slide, {
    guestLabel: guestName,
    kind: 'owner',
    messagingMode,
  });
  const hintKey = href ? promoCtaHintKey(interaction, 'owner') : null;
  const label = ownerBrandName || t('promos.yourOperator');

  return (
    <div className={`rounded-xl border border-amber-200/80 bg-amber-50/90 overflow-hidden ${className}`}>
      <div className="min-h-[4.5rem] p-1">
        <PromoOfferCard
          title={slide.title}
          subtitle={slide.subtitle}
          imageUrl={slide.imageUrl}
          imageKey={slide.imageKey}
          metaLine={t('promos.fromOwner', { name: label })}
          href={href || undefined}
          onClick={() => onPromoClick?.({ kind: 'owner', id: slide.id, index: idx })}
          variant="owner"
          ctaHint={hintKey ? t(`promos.${hintKey}`) : undefined}
          className="!border-0 !rounded-lg !bg-transparent hover:!border-0"
        />
      </div>
      {list.length > 1 ? (
        <div className="flex items-center justify-between border-t border-amber-200/60 px-1 py-1 bg-amber-50/80">
          <button
            type="button"
            aria-label={t('promos.prevSlide')}
            className="p-2.5 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-md text-navy/60 hover:bg-white/80"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setIdx((i) => (i - 1 + list.length) % list.length);
            }}
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <motionDots count={list.length} active={idx} onSelect={setIdx} />
          <button
            type="button"
            aria-label={t('promos.nextSlide')}
            className="p-2.5 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-md text-navy/60 hover:bg-white/80"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setIdx((i) => (i + 1) % list.length);
            }}
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      ) : null}
    </div>
  );
}

function motionDots({ count, active, onSelect }) {
  return (
    <span className="flex items-center gap-1.5">
      {Array.from({ length: count }).map((_, i) => (
        <button
          key={i}
          type="button"
          aria-label={`Slide ${i + 1}`}
          className={`h-2 rounded-full transition-all ${
            i === active ? 'w-5 bg-brand' : 'w-2 bg-navy/25 hover:bg-navy/40'
          }`}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onSelect(i);
          }}
        />
      ))}
    </span>
  );
}