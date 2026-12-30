import { useTranslation } from 'react-i18next';
import { Headphones, MapPin, Router } from 'lucide-react';
import { usePublicConfig, whatsappUrl } from '../../hooks/usePublicConfig';
import {
  OWNER_SUPPORT_ONSITE_XAF,
  OWNER_SUPPORT_REMOTE_XAF,
} from '../../config/ownerSupportPricing';

function formatXaf(amount, language) {
  const locale = language?.startsWith('fr') ? 'fr-FR' : 'en-US';
  return new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(amount);
}

export default function OwnerSupportOptions({ className = '' }) {
  const { t, i18n } = useTranslation('marketing');
  const { contactWhatsApp } = usePublicConfig();
  const remoteXaf = formatXaf(OWNER_SUPPORT_REMOTE_XAF, i18n.language);
  const onsiteXaf = formatXaf(OWNER_SUPPORT_ONSITE_XAF, i18n.language);
  const remoteWa = whatsappUrl(contactWhatsApp, t('waSupportRemote'));
  const onsiteWa = whatsappUrl(contactWhatsApp, t('waSupportOnsite'));

  return (
    <div className={className}>
      <div className="max-w-2xl">
        <p className="mkt-eyebrow text-brand">{t('support.eyebrow')}</p>
        <h2 className="mkt-display mt-4 text-3xl sm:text-4xl text-navy">{t('support.title')}</h2>
        <p className="mt-4 text-base text-navy/55 leading-relaxed max-w-xl">{t('support.lead')}</p>
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-navy/10 bg-white p-6 sm:p-7">
          <span className="mkt-icon-frame border-brand/15">
            <Router className="h-4 w-4 text-brand" strokeWidth={1.75} />
          </span>
          <p className="mkt-eyebrow mt-5 text-navy/45">{t('support.freeLabel')}</p>
          <p className="mkt-display mt-2 text-2xl text-navy">{t('support.freeTitle')}</p>
          <p className="mt-3 text-sm leading-relaxed text-navy/55">{t('support.freeBody')}</p>
        </div>

        <div className="rounded-xl border border-navy/10 bg-white p-6 sm:p-7">
          <span className="mkt-icon-frame border-brand/15">
            <Headphones className="h-4 w-4 text-brand" strokeWidth={1.75} />
          </span>
          <p className="mkt-eyebrow mt-5 text-navy/45">{t('support.remoteLabel')}</p>
          <p className="mkt-display mt-2 text-2xl text-navy">
            {remoteXaf} <span className="text-base text-navy/45">XAF</span>
          </p>
          <p className="mt-3 text-sm leading-relaxed text-navy/55">{t('support.remoteBody')}</p>
          {remoteWa ? (
            <a
              href={remoteWa}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex text-sm font-semibold text-brand hover:text-brand-dark"
            >
              {t('support.remoteCta')}
            </a>
          ) : null}
        </div>

        <div className="rounded-xl border border-navy/10 bg-white p-6 sm:p-7">
          <span className="mkt-icon-frame border-brand/15">
            <MapPin className="h-4 w-4 text-brand" strokeWidth={1.75} />
          </span>
          <p className="mkt-eyebrow mt-5 text-navy/45">{t('support.onsiteLabel')}</p>
          <p className="mkt-display mt-2 text-2xl text-navy">
            {onsiteXaf} <span className="text-base text-navy/45">XAF</span>
            <span className="block text-sm font-normal text-navy/55 mt-1">{t('support.onsitePlus')}</span>
          </p>
          <p className="mt-3 text-sm leading-relaxed text-navy/55">{t('support.onsiteBody')}</p>
          {onsiteWa ? (
            <a
              href={onsiteWa}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex text-sm font-semibold text-brand hover:text-brand-dark"
            >
              {t('support.onsiteCta')}
            </a>
          ) : null}
        </div>
      </div>

      <p className="mt-6 text-xs text-navy/45 leading-relaxed max-w-2xl">{t('support.note')}</p>
    </div>
  );
}