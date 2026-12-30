import { ChevronRight, ExternalLink } from 'lucide-react';
import { promoImageSrc } from '../portal/promos/promoUtils';

const variantStyles = {
  platform: {
    wrap: 'border-gray-200 bg-white hover:border-brand/30',
    meta: 'text-navy/40',
  },
  owner: {
    wrap: 'border-amber-200/80 bg-amber-50/90 hover:border-amber-300/80',
    meta: 'text-amber-900/70',
  },
};

export default function PromoOfferCard({
  title,
  subtitle,
  imageUrl,
  imageKey,
  metaLine,
  href,
  onClick,
  variant = 'platform',
  fallbackLabel = 'S',
  ctaHint,
  className = '',
}) {
  const img = promoImageSrc(imageUrl || imageKey);
  const v = variantStyles[variant] || variantStyles.platform;

  const inner = (
    <>
      {img ? (
        <img src={img} alt="" className="w-14 h-14 sm:w-16 sm:h-16 rounded-lg object-cover shrink-0 bg-surface-muted" />
      ) : (
        <div
          className={`w-14 h-14 sm:w-16 sm:h-16 rounded-lg shrink-0 flex items-center justify-center text-lg font-bold ${
            variant === 'owner' ? 'bg-white/80 text-amber-800' : 'bg-brand/10 text-brand'
          }`}
        >
          {fallbackLabel?.charAt(0)?.toUpperCase() || '•'}
        </div>
      )}
      <div className="min-w-0 flex-1 text-left py-0.5">
        {metaLine ? (
          <p className={`text-[10px] font-medium uppercase tracking-wide ${v.meta}`}>{metaLine}</p>
        ) : null}
        <p className="text-sm font-semibold text-navy leading-snug">{title}</p>
        {subtitle ? <p className="text-xs text-navy/55 mt-0.5 line-clamp-2">{subtitle}</p> : null}
        {ctaHint ? <p className="text-[10px] text-navy/45 mt-1">{ctaHint}</p> : null}
      </div>
      {href ? (
        <span className="self-center shrink-0 text-navy/35" aria-hidden>
          {variant === 'platform' ? <ExternalLink className="w-4 h-4" /> : <ChevronRight className="w-5 h-5" />}
        </span>
      ) : null}
    </>
  );

  const rowClass = `flex gap-3 p-3 sm:p-3.5 rounded-xl border transition-colors min-h-[44px] items-center ${v.wrap} ${className}`;

  if (href) {
    const isTel = href.startsWith('tel:');
    return (
      <a
        href={href}
        target={isTel ? undefined : '_blank'}
        rel={isTel ? undefined : 'noopener noreferrer'}
        className={rowClass}
        onClick={() => onClick?.()}
      >
        {inner}
      </a>
    );
  }

  return <div className={rowClass}>{inner}</div>;
}