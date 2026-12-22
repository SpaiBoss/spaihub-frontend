import { Download, Smartphone } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Card } from './ui';
import { useOwnerAppRelease } from '../hooks/useOwnerAppRelease';
import { LocaleLink } from './LocaleLink';

export default function OwnerAppDownloadCard() {
  const { t } = useTranslation('owner');
  const { loading, available, versionLabel, downloadCount, downloadUrl } = useOwnerAppRelease();

  return (
    <Card bodyClassName="p-4 sm:p-5">
      <div className="flex gap-4 items-start">
        <div className="shrink-0 rounded-lg bg-brand/10 p-2.5 text-brand">
          <Smartphone className="w-6 h-6" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-navy">{t('home.ownerAppTitle')}</p>
          <p className="text-sm text-navy/60 mt-1">{t('home.ownerAppBody')}</p>
          {!loading && available && (
            <p className="text-xs text-navy/50 mt-2">
              {t('home.ownerAppMeta', {
                version: versionLabel,
                count: downloadCount.toLocaleString(),
              })}
            </p>
          )}
          {!loading && !available && (
            <p className="text-xs text-navy/50 mt-2">{t('home.ownerAppSoon')}</p>
          )}
          <div className="mt-3 flex flex-wrap gap-3 items-center">
            <a
              href={downloadUrl}
              className={`inline-flex items-center gap-1.5 text-sm font-medium ${
                available ? 'text-brand hover:text-brand-dark' : 'text-navy/40 pointer-events-none'
              }`}
            >
              <Download className="w-4 h-4" />
              {t('home.ownerAppDownload')}
            </a>
            <LocaleLink to="/app" className="text-sm text-navy/50 hover:text-navy">
              {t('home.ownerAppLearnMore')}
            </LocaleLink>
          </div>
        </div>
      </div>
    </Card>
  );
}