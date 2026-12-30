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

/** Guest → operator message when owner did not set a custom WhatsApp prefill. */
export function ownerPromoWhatsAppDefault(item, guestLabel) {
  const place = guestLabel?.trim();
  const title = item.title?.trim();
  const subtitle = item.subtitle?.trim();
  const lines = ['Hello,'];
  if (place) lines.push(place);
  if (title && subtitle) {
    lines.push(`I'm interested in: ${title} — ${subtitle}`);
  } else if (title) {
    lines.push(`I'm interested in: ${title}`);
  } else if (subtitle) {
    lines.push(`I'm interested in: ${subtitle}`);
  } else {
    lines.push('I have a question from your WiFi payment page.');
  }
  return lines.join('\n\n');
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
      if (kind === 'owner') {
        msg = ownerPromoWhatsAppDefault(item, guestLabel);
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