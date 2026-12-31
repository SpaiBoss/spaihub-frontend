import { ExternalLink } from 'lucide-react';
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
  const isOwner = variant === 'owner';
  const thumbClass = 'w-11 h-11 sm:w-12 sm:h-12';

  const inner = (
    <>
      {img ? (
        <img src={img} alt="" className={`${thumbClass} rounded-lg object-cover shrink-0 bg-surface-muted`} />
      ) : (
        <div
          className={`${thumbClass} rounded-lg shrink-0 flex items-center justify-center text-base font-bold ${
            isOwner ? 'bg-white/80 text-amber-800' : 'bg-brand/10 text-brand'
          }`}
        >
          {fallbackLabel?.charAt(0)?.toUpperCase() || '•'}
        </div>
      )}
      <div className="min-w-0 flex-1 text-left py-0.5 pr-0.5">
        {metaLine ? (
          <p className={`text-[9px] sm:text-[10px] font-medium uppercase tracking-wide leading-tight ${v.meta}`}>
            {metaLine}
          </p>
        ) : null}
        <p className="font-semibold text-navy leading-snug mt-0.5 text-[11px] sm:text-xs line-clamp-3">{title}</p>
        {subtitle ? (
          <p className="text-navy/55 mt-0.5 text-[10px] sm:text-[11px] leading-snug line-clamp-4">{subtitle}</p>
        ) : null}
        {ctaHint ? <p className="text-[9px] text-navy/45 mt-0.5 leading-tight">{ctaHint}</p> : null}
      </div>
      {href && variant === 'platform' ? (
        <span className="self-center shrink-0 text-navy/30 pr-0.5" aria-hidden>
          <ExternalLink className="w-3.5 h-3.5" />
        </span>
      ) : null}
    </>
  );

  const rowClass = `flex gap-2 p-2 sm:p-2.5 rounded-xl border transition-colors min-h-[44px] items-center ${v.wrap} ${className}`;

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