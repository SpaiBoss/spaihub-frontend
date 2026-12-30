import { whatsappUrl } from '../../../hooks/usePublicConfig';
import { resolveMediaUrl } from '../../../utils/mediaUrl';

/** @typedef {'captive' | 'online'} PromoMessagingMode */

/** Cameroon-style numbers → tel:+237… (works on captive portal without data). */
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
 * Resolve promo tap target for captive vs online guests.
 * On captive (no Wi‑Fi data before/during pay), WhatsApp CTAs become `tel:` so the dialer opens.
 * After access is granted, WhatsApp links work as configured.
 *
 * @param {object} item — promo slide or platform catalog item
 * @param {{ guestLabel?: string, locationName?: string, kind?: 'owner'|'platform', messagingMode?: PromoMessagingMode }|string} context
 * @returns {{ href: string|null, interaction: 'tel'|'whatsapp'|'web'|null }}
 */
export function resolvePromoCta(item, context) {
  if (!item) return { href: null, interaction: null };

  const guestLabel =
    typeof context === 'string' ? context : context?.guestLabel || context?.locationName || '';
  const kind = typeof context === 'object' && context?.kind ? context.kind : 'platform';
  const messagingMode =
    typeof context === 'object' && context?.messagingMode ? context.messagingMode : 'captive';

  if (item.ctaType === 'tel' || item.ctaType === 'phone') {
    return { href: telHref(item.ctaValue), interaction: 'tel' };
  }

  if (item.ctaType === 'whatsapp') {
    const digits = String(item.ctaValue || '').replace(/\D/g, '');
    if (!digits) return { href: null, interaction: null };

    if (messagingMode === 'captive') {
      return { href: telHref(item.ctaValue), interaction: 'tel' };
    }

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
    return { href: whatsappUrl(digits, msg), interaction: 'whatsapp' };
  }

  if (item.ctaType === 'url' && item.ctaValue) {
    const v = String(item.ctaValue).trim();
    if (v.startsWith('tel:')) return { href: v, interaction: 'tel' };
    if (messagingMode === 'captive' && /^https?:\/\/(wa\.me|api\.whatsapp\.com)\//i.test(v)) {
      const extracted = v.replace(/\D/g, '');
      const href = telHref(extracted) || v;
      return { href, interaction: href.startsWith('tel:') ? 'tel' : 'web' };
    }
    return { href: item.ctaValue, interaction: 'web' };
  }

  return { href: null, interaction: null };
}

/** @deprecated Use resolvePromoCta — returns href only */
export function resolvePromoHref(item, context) {
  return resolvePromoCta(item, context).href;
}

/** i18n key suffix for portal `promos.*` hints */
export function promoCtaHintKey(interaction, variant = 'platform') {
  if (interaction === 'tel') {
    return variant === 'owner' ? 'tapToCall' : 'opensDialer';
  }
  if (interaction === 'whatsapp') return 'opensWhatsApp';
  if (interaction === 'web') return 'opensLink';
  return null;
}

export function promoImageSrc(imageKeyOrUrl) {
  if (!imageKeyOrUrl) return null;
  if (imageKeyOrUrl.startsWith('http') || imageKeyOrUrl.startsWith('/')) {
    return resolveMediaUrl(imageKeyOrUrl);
  }
  return resolveMediaUrl(`/media/${imageKeyOrUrl}`);
}