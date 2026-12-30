import { useTranslation } from 'react-i18next';
import BrandLogo from './BrandLogo';
import { whatsappUrl } from '../hooks/usePublicConfig';
import { telHref } from './portal/promos/promoUtils';
import { resolveMediaUrl } from '../utils/mediaUrl';

function WhatsAppIcon({ className = 'w-5 h-5' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.435 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}

function formatSupportWhatsAppDisplay(digits) {
  if (digits.startsWith('237') && digits.length === 12) {
    const local = digits.slice(3);
    return `+237 ${local.slice(0, 3)} ${local.slice(3, 6)} ${local.slice(6)}`;
  }
  if (digits.length > 0) {
    return `+${digits}`;
  }
  return digits;
}

export function PortalWhatsAppSupport({ phone, locationName, messagingMode = 'captive' }) {
  const { t } = useTranslation('portal');
  const digits = String(phone || '').replace(/\D/g, '');
  if (!digits) return null;

  const message = locationName
    ? t('whatsappPrefill', { location: locationName })
    : t('whatsappPrefillShort');
  const online = messagingMode === 'online';
  const href = online ? whatsappUrl(digits, message) : telHref(digits);
  if (!href) return null;

  const displayNumber = formatSupportWhatsAppDisplay(digits);
  const isTel = href.startsWith('tel:');

  return (
    <div className="mt-4 rounded-xl border border-[#25D366]/35 bg-[#25D366]/10 px-4 py-3 text-center">
      <a
        href={href}
        target={isTel ? undefined : '_blank'}
        rel={isTel ? undefined : 'noopener noreferrer'}
        className="flex w-full items-center justify-center gap-2 text-sm font-semibold text-[#128C7E] hover:text-[#0d6b5f] transition-colors min-h-[44px]"
      >
        <WhatsAppIcon />
        {online ? t('whatsappButton') : t('callSupportButton')}
      </a>
      <p className="text-xs text-navy/55 mt-1 leading-snug">
        {online ? t('whatsappNumberHintOnline') : t('whatsappNumberHint')}
      </p>
      <p className="font-mono text-lg font-semibold text-navy mt-1.5 tracking-wide tabular-nums">
        {displayNumber}
      </p>
    </div>
  );
}

export default function PortalBrand({ branding, theme = 'dark', textClassName = 'text-3xl', className = '' }) {
  const name = branding?.brandName;
  const logoUrl = resolveMediaUrl(branding?.logoUrl);

  if (logoUrl) {
    return (
      <div className={`flex flex-col items-center justify-center gap-2 ${className}`}>
        <img
          src={logoUrl}
          alt={name || 'Hotspot logo'}
          className="max-h-14 max-w-[220px] object-contain"
          referrerPolicy="no-referrer"
        />
        {name && (
          <p className={`font-semibold ${theme === 'dark' ? 'text-white/90' : 'text-navy'} text-sm`}>
            {name}
          </p>
        )}
      </div>
    );
  }

  if (name) {
    return (
      <h1
        className={`font-bold tracking-tight leading-tight text-center ${textClassName} ${
          theme === 'dark' ? 'text-white' : 'text-navy'
        } ${className}`}
      >
        {name}
      </h1>
    );
  }

  return <BrandLogo theme={theme} className={className} textClassName={textClassName} />;
}

export function PortalCredit() {
  return (
    <p className="text-center text-xs mt-6 text-navy/35">
      Powered by{' '}
      <a
        href="https://www.spaitrace.com"
        target="_blank"
        rel="noreferrer"
        className="font-medium text-navy/55 hover:text-brand"
      >
        www.spaitrace.com
      </a>
    </p>
  );
}
