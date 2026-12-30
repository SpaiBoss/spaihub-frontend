import { useCallback, useState } from 'react';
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
  const multi = list.length > 1;
  const slideAnimClass = animDir < 0 ? 'promo-carousel-slide-in-reverse' : 'promo-carousel-slide-in';

  return (
    <div
      className={`rounded-xl border border-amber-200/80 bg-amber-50/90 overflow-hidden ${className}`}
      role="region"
      aria-roledescription="carousel"
      aria-label={t('promos.ownerCarousel')}
    >
      <div className={`flex items-stretch ${multi ? 'gap-0.5 px-0.5 pt-1' : 'p-1'}`}>
        {multi ? (
          <button
            type="button"
            aria-label={t('promos.prevSlide')}
            className="shrink-0 self-center p-2 min-h-[44px] min-w-[40px] flex items-center justify-center rounded-lg text-navy/55 hover:bg-white/70 transition-colors"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              goPrev();
            }}
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        ) : null}

        <div className="flex-1 min-w-0 min-h-[4.5rem] relative overflow-hidden">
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
            className="shrink-0 self-center p-2 min-h-[44px] min-w-[40px] flex items-center justify-center rounded-lg text-navy/55 hover:bg-white/70 transition-colors"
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
        <motionDots
          count={list.length}
          active={idx}
          onSelect={(i) => goTo(i, i > idx ? 1 : -1)}
          labelFor={(n) => t('promos.goToSlide', { n })}
        />
      ) : null}
    </div>
  );
}

function motionDots({ count, active, onSelect, labelFor }) {
  return (
    <div
      role="tablist"
      className="flex items-center justify-center gap-2 pb-3 pt-2 border-t border-amber-200/50 bg-amber-50/60"
    >
      {Array.from({ length: count }).map((_, i) => {
        const isActive = i === active;
        return (
          <button
            key={i}
            type="button"
            role="tab"
            aria-selected={isActive}
            aria-label={labelFor(i + 1)}
            className={`rounded-full transition-all duration-300 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 ${
              isActive ? 'h-2.5 w-2.5 bg-brand shadow-sm scale-110' : 'h-2 w-2 bg-navy/25 hover:bg-navy/45 hover:scale-105'
            }`}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onSelect(i);
            }}
          />
        );
      })}
    </div>
  );
}