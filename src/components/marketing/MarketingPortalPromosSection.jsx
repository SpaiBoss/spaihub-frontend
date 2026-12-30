import { useTranslation } from 'react-i18next';
import { Megaphone, Layers, MessageCircle } from 'lucide-react';
import { LocaleLink } from '../LocaleLink';
import SectionBlock from '../patterns/SectionBlock';

const tiles = [
  { key: 'strip', icon: Layers },
  { key: 'carousel', icon: Megaphone },
  { key: 'billing', icon: MessageCircle },
];

export default function MarketingPortalPromosSection({ className = '' }) {
  const { t } = useTranslation('marketing');

  return (
    <SectionBlock
      className={className}
      eyebrow={t('portalPromos.eyebrow')}
      title={t('portalPromos.title')}
      lead={t('portalPromos.lead')}
    >
      <div className="grid gap-4 sm:grid-cols-3 mt-2">
        {tiles.map(({ key, icon: Icon }) => (
          <div
            key={key}
            className="rounded-xl border border-navy/10 bg-white p-5 shadow-sm hover:border-brand/25 transition-colors"
          >
            <motionIconFrame Icon={Icon} />
            <h3 className="text-base font-semibold text-navy mt-3">{t(`portalPromos.${key}Title`)}</h3>
            <p className="text-sm text-navy/55 mt-2 leading-relaxed">{t(`portalPromos.${key}Body`)}</p>
          </div>
        ))}
      </div>
      <p className="text-sm text-navy/55 mt-6">
        <LocaleLink to="/auth/register" className="font-medium text-brand hover:underline">
          {t('portalPromos.cta')}
        </LocaleLink>
      </p>
    </SectionBlock>
  );
}

function motionIconFrame({ Icon }) {
  return (
    <span className="inline-flex rounded-lg bg-brand/10 p-2.5 text-brand">
      <Icon className="w-5 h-5" strokeWidth={1.75} />
    </span>
  );
}