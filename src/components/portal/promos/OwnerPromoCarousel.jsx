import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { promoImageSrc, resolvePromoHref } from './promoUtils';

/**
 * Optional owner carousel — max 3 light slides.
 */
export default function OwnerPromoCarousel({
  slides = [],
  ownerBrandName,
  guestLabel,
  locationName,
  onPromoClick,
}) {
  const { t } = useTranslation('portal');
  const list = slides.slice(0, 3);
  const [idx, setIdx] = useState(0);
  if (!list.length) return null;

  const slide = list[idx] ?? list[0];
  const guestName = guestLabel || ownerBrandName?.trim() || locationName;
  const href = resolvePromoHref(slide, { guestLabel: guestName, kind: 'owner' });
  const img = promoImageSrc(slide.imageUrl || slide.imageKey);
  const label = ownerBrandName || t('promos.yourOperator');

  const body = (
    <div className="relative rounded-xl border border-amber-200/80 bg-amber-50/90 overflow-hidden">
      <motionInner className="flex gap-3 p-3 min-h-[5.5rem]">
        {img ? (
          <img src={img} alt="" className="w-16 h-16 rounded-lg object-cover shrink-0" />
        ) : (
          <div className="w-16 h-16 rounded-lg bg-white/80 shrink-0" />
        )}
        <div className="min-w-0 flex-1 text-left">
          <p className="text-[10px] font-medium text-amber-900/70 uppercase tracking-wide">
            {t('promos.fromOwner', { name: label })}
          </p>
          <p className="text-sm font-semibold text-navy mt-0.5">{slide.title}</p>
          {slide.subtitle ? (
            <p className="text-xs text-navy/60 mt-0.5 line-clamp-2">{slide.subtitle}</p>
          ) : null}
        </div>
      </motionInner>
      {list.length > 1 ? (
        <div className="flex items-center justify-between border-t border-amber-200/60 px-2 py-1.5 bg-amber-50">
          <button
            type="button"
            aria-label={t('promos.prevSlide')}
            className="p-1.5 rounded-md text-navy/60 hover:bg-white/80"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setIdx((i) => (i - 1 + list.length) % list.length);
            }}
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-[10px] text-navy/50 tabular-nums">
            {idx + 1} / {list.length}
          </span>
          <button
            type="button"
            aria-label={t('promos.nextSlide')}
            className="p-1.5 rounded-md text-navy/60 hover:bg-white/80"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setIdx((i) => (i + 1) % list.length);
            }}
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      ) : null}
    </div>
  );

  if (href) {
    return (
      <div className="mb-4">
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="block"
          onClick={() => onPromoClick?.({ kind: 'owner', id: slide.id, index: idx })}
        >
          {body}
        </a>
      </div>
    );
  }

  return <div className="mb-4">{body}</div>;
}

function motionInner({ children, className }) {
  return <div className={className}>{children}</div>;
}