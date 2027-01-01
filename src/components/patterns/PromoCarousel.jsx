import { useCallback, useEffect, useState } from 'react';
import { trackPortalPromoEvent } from '../../utils/portalPromoEvents';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import PromoOfferCard from './PromoOfferCard';
import { promoCtaHintKey, resolvePromoCta } from '../portal/promos/promoUtils';

/**
 * Owner promo carousel (max 3 slides). Side arrows only — no footer row.
 */
export default function PromoCarousel({
  slides = [],
  ownerBrandName,
  guestLabel,
  locationName,
  onPromoClick,
  messagingMode = 'captive',
  analyticsRouterToken,
  className = '',
}) {
  const { t } = useTranslation('portal');
  const list = slides.slice(0, 3);
  const [idx, setIdx] = useState(0);
  const [animDir, setAnimDir] = useState(1);

  const goTo = useCallback(
    (next, direction) => {
      if (next === idx || next < 0 || next >= list.length) return;
      setAnimDir(direction);
      setIdx(next);
    },
    [idx, list.length]
  );

  const goPrev = useCallback(() => {
    goTo((idx - 1 + list.length) % list.length, -1);
  }, [goTo, idx, list.length]);

  const goNext = useCallback(() => {
    goTo((idx + 1) % list.length, 1);
  }, [goTo, idx, list.length]);

  const slide = list[idx] ?? list[0];

  useEffect(() => {
    if (!analyticsRouterToken || !slide?.id) return;
    trackPortalPromoEvent(analyticsRouterToken, {
      eventType: 'IMPRESSION',
      slot: 'owner_carousel',
      ownerSlideId: slide.id,
    });
  }, [analyticsRouterToken, slide?.id]);

  if (!list.length) return null;
  const guestName = guestLabel || ownerBrandName?.trim() || locationName;
  const { href, interaction } = resolvePromoCta(slide, {
    guestLabel: guestName,
    kind: 'owner',
    messagingMode,
  });
  const hintKey = href ? promoCtaHintKey(interaction, 'owner') : null;
  const label = ownerBrandName || t('promos.yourOperator');
  const multi = list.length > 1;
  const slideAnimClass = animDir < 0 ? 'promo-carousel-slide-in-reverse' : 'promo-carousel-slide-in';

  return (
    <div
      className={`rounded-xl border border-amber-200/80 bg-amber-50/90 overflow-hidden ${className}`}
      role="region"
      aria-roledescription="carousel"
      aria-label={t('promos.ownerCarousel')}
      aria-live="polite"
    >
      <div
        className={`flex flex-nowrap items-center gap-0.5 p-1 ${multi ? 'pr-0.5 pl-0.5' : ''}`}
      >
        {multi ? (
          <button
            type="button"
            aria-label={t('promos.prevSlide')}
            className="shrink-0 p-2 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-navy/55 hover:bg-white/70 transition-colors"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              goPrev();
            }}
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        ) : null}

        <div className="flex-1 min-w-0 relative overflow-hidden">
          <div key={idx} className={`promo-carousel-slide ${slideAnimClass}`}>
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
        </div>

        {multi ? (
          <button
            type="button"
            aria-label={t('promos.nextSlide')}
            className="shrink-0 p-2 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-navy/55 hover:bg-white/70 transition-colors"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              goNext();
            }}
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        ) : null}
      </div>

      {multi ? (
        <p className="sr-only">
          {t('promos.slidePosition', { current: idx + 1, total: list.length })}
        </p>
      ) : null}
    </div>
  );
}