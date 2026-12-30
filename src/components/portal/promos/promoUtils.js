import { whatsappUrl } from '../../../hooks/usePublicConfig';
import { resolveMediaUrl } from '../../../utils/mediaUrl';

export function resolvePromoHref(item, locationName) {
  if (!item) return null;
  if (item.ctaType === 'whatsapp') {
    const digits = String(item.ctaValue || '').replace(/\D/g, '');
    const msg = item.ctaMessage
    || (locationName
      ? `Hello SpaiHub — inquiry from ${locationName} hotspot`
      : 'Hello SpaiHub — hotspot services inquiry');
    return whatsappUrl(digits, msg);
  }
  if (item.ctaType === 'url' && item.ctaValue) {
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