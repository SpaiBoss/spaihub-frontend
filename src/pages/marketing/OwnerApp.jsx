import { Smartphone, Download } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Seo from '../../components/Seo';
import { LocaleLink } from '../../components/LocaleLink';
import {
  MarketingHeading,
  MarketingSection,
} from '../../components/marketing/MarketingPrimitives';
import { useOwnerAppRelease } from '../../hooks/useOwnerAppRelease';

export default function OwnerApp() {
  const { t } = useTranslation('marketing');
  const { loading, available, versionLabel, downloadCount, downloadUrl } = useOwnerAppRelease();

  return (
    <>
      <Seo title={t('ownerApp.seoTitle')} description={t('ownerApp.seoDescription')} />
      <MarketingSection className="pt-14 sm:pt-20 pb-16 sm:pb-24">
        <MarketingHeading
          eyebrow={t('ownerApp.eyebrow')}
          title={t('ownerApp.title')}
          subtitle={t('ownerApp.subtitle')}
        />

        <div className="mt-10 max-w-xl rounded-2xl border border-navy/10 bg-white p-6 sm:p-8 shadow-sm">
          <div className="flex items-start gap-4">
            <motionIcon />
            <div className="flex-1 min-w-0">
              {!loading && available && (
                <p className="text-sm font-medium text-brand">
                  {t('ownerApp.version', { version: versionLabel })}
                </p>
              )}
              {!loading && !available && (
                <p className="text-sm font-medium text-navy/60">{t('ownerApp.comingSoon')}</p>
              )}
              <p className="mt-2 text-sm text-navy/70 leading-relaxed">{t('ownerApp.body')}</p>
              {!loading && available && (
                <p className="mt-3 text-xs text-navy/50 tabular-nums">
                  {t('ownerApp.downloadCount', { count: downloadCount.toLocaleString() })}
                </p>
              )}
              <a
                href={downloadUrl}
                className={`mt-6 inline-flex items-center gap-2 rounded-lg px-6 py-3.5 text-sm font-medium text-white transition-colors ${
                  available ? 'bg-brand hover:bg-brand-dark' : 'bg-navy/30 pointer-events-none'
                }`}
                aria-disabled={!available}
              >
                <Download className="w-4 h-4" />
                {t('ownerApp.download')}
              </a>
            </div>
          </div>
        </div>

        <ol className="mt-10 max-w-xl space-y-3 text-sm text-navy/70 list-decimal list-inside">
          {Array.isArray(t('ownerApp.steps', { returnObjects: true }))
            ? t('ownerApp.steps', { returnObjects: true }).map((step) => (
                <li key={step}>{step}</li>
              ))
            : null}
        </ol>

        <p className="mt-8 text-sm text-navy/50">
          {t('ownerApp.signInHint')}{' '}
          <LocaleLink to="/login" className="text-brand font-medium hover:text-brand-dark">
            {t('ownerApp.signIn')}
          </LocaleLink>
        </p>
        <LocaleLink
          to="/help/reference-owner-android-app"
          className="mt-4 inline-block text-sm font-medium text-brand hover:text-brand-dark"
        >
          {t('ownerApp.helpLink')}
        </LocaleLink>
      </MarketingSection>
    </>
  );
}

function motionIcon() {
  return (
    <div className="shrink-0 rounded-xl bg-brand/10 p-3 text-brand">
      <Smartphone className="w-8 h-8" />
    </div>
  );
}