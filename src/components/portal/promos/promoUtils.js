import { whatsappUrl } from '../../../hooks/usePublicConfig';
import { resolveMediaUrl } from '../../../utils/mediaUrl';

/** Cameroon-style numbers → tel:+237… (works on captive portal without WhatsApp web). */
export function telHref(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (!digits) return null;
  let e164 = digits;
  if (!e164.startsWith('237')) {
    e164 = `237${e164.replace(/^0+/, '')}`;
  }
  return `tel:+${e164}`;
}

/**
 * @param {object} item — promo slide or platform catalog item
 * @param {{ guestLabel?: string, kind?: 'owner'|'platform' }|string} context — guest-facing hotspot name; kind owner = paid carousel (no SpaiHub greeting)
 */
export function resolvePromoHref(item, context) {
  if (!item) return null;
  const guestLabel =
    typeof context === 'string' ? context : context?.guestLabel || context?.locationName || '';
  const kind = typeof context === 'object' && context?.kind ? context.kind : 'platform';

  if (item.ctaType === 'tel' || item.ctaType === 'phone') {
    return telHref(item.ctaValue);
  }
  if (item.ctaType === 'whatsapp') {
    const digits = String(item.ctaValue || '').replace(/\D/g, '');
    let msg = item.ctaMessage?.trim();
    if (!msg) {
      const tail = item.subtitle?.trim() || 'Guest inquiry from your WiFi portal';
      if (kind === 'owner') {
        msg = guestLabel ? `Hello ${guestLabel} — ${tail}` : `Hello — ${tail}`;
      } else {
        msg = guestLabel
          ? `Hello SpaiHub — inquiry from ${guestLabel} hotspot`
          : 'Hello SpaiHub — hotspot services inquiry';
      }
    }
    return whatsappUrl(digits, msg);
  }
  if (item.ctaType === 'url' && item.ctaValue) {
    const v = String(item.ctaValue).trim();
    if (v.startsWith('tel:')) return v;
    return item.ctaValue;
  }
  return null;
}

export function promoImageSrc(imageKeyOrUrl) {
  if (!imageKeyOrUrl) return null;
  if (imageKeyOrUrl.startsWith('http') || imageKeyOrUrl.startsWith('/')) {
    return resolveMediaUrl(imageKeyOrUrl);
  }
  return resolveMediaUrl(`/media/${imageKeyOrUrl}`);
}