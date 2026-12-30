import {
  OWNER_SUPPORT_ONSITE_XAF,
  OWNER_SUPPORT_REMOTE_XAF,
} from '../../config/ownerSupportPricing';

function formatXaf(amount, language) {
  const locale = language?.startsWith('fr') ? 'fr-FR' : 'en-US';
  return new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(amount);
}

export function getMarketingFaq(t, fee, language) {
  const vars = {
    fee,
    remote: formatXaf(OWNER_SUPPORT_REMOTE_XAF, language),
    onsite: formatXaf(OWNER_SUPPORT_ONSITE_XAF, language),
  };
  const items = t('faq.items', { returnObjects: true });
  if (!Array.isArray(items)) return [];
  return items.map((_, i) => ({
    q: t(`faq.items.${i}.q`, vars),
    a: t(`faq.items.${i}.a`, vars),
  }));
}
