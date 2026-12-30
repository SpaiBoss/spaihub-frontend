import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { CheckCircle, Loader, Ticket } from 'lucide-react';
import { PortalShell, PortalCard } from '../../components/portal/PortalLayout';
import { OwnerPromoPlacement, SpaiHubPromoPlacement } from '../../components/portal/promos/PromoPlacement';
import PortalMediaAccessTile from '../../components/portal/promos/PortalMediaAccessTile';
import mock from './mockAds.json';

export default function PortalPreviewState() {
  const { state } = useParams();
  const { t } = useTranslation('portal');
  const branding = {
    brandName: mock.branding.brandName,
    accentColor: mock.branding.accentColor,
    welcomeText: mock.branding.welcomeText,
  };
  const accentStyle = branding.accentColor ? { backgroundColor: branding.accentColor } : undefined;
  const ownerSlides = mock.subscribed ? mock.ownerPromos : [];
  const spaihub = mock.spaihubPromos;

  const promosBelow = (messagingMode) => (
    <SpaiHubPromoPlacement items={spaihub} locationName={mock.locationName} messagingMode={messagingMode} />
  );

  const ownerPromoAfterPackages = (messagingMode) =>
    ownerSlides?.length > 0 ? (
      <div className="mb-5 -mt-1">
        <OwnerPromoPlacement
          slides={ownerSlides}
          ownerBrandName={branding.brandName}
          locationName={mock.locationName}
          messagingMode={messagingMode}
        />
      </div>
    ) : null;

  if (state === 'pre-pay-pay') {
    return (
      <PortalShell
        branding={branding}
        supportWhatsApp={mock.supportWhatsApp}
        locationName={mock.locationName}
        promosBelowCard={promosBelow('captive')}
        messagingMode="captive"
      >
        <PortalCard>
          <header className="text-center mb-6">
            <p className="text-xs font-medium text-navy/45 tracking-wide mb-2">{t('hotspot')}</p>
            <h1 className="text-xl font-semibold text-navy">{mock.locationName}</h1>
            <p className="text-navy/55 text-sm mt-1">{branding.welcomeText}</p>
          </header>
          <div className="flex rounded-lg bg-surface-muted border border-gray-200 p-0.5 mb-6">
            <span className="flex-1 py-2.5 text-center text-xs font-medium bg-white rounded-md border border-gray-200 shadow-sm">
              {t('payTab')}
            </span>
            <span className="flex-1 py-2.5 text-center text-xs text-navy/50">{t('voucherTab')}</span>
            <span className="flex-1 py-2.5 text-center text-xs text-navy/50">{t('resumeTab')}</span>
          </div>
          <p className="text-xs text-center text-navy/50 mb-4">{t('payTabHint')}</p>
          <div className="space-y-2.5 mb-5">
            {mock.mockPackages.map((pkg) => (
              <div
                key={pkg.id}
                className="w-full p-4 rounded-xl border-2 border-navy bg-navy/[0.03] text-left"
              >
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-navy">{pkg.name}</span>
                  <span className="font-bold text-brand">{pkg.priceXaf} XAF</span>
                </div>
                <p className="text-sm text-navy/55 mt-1">{pkg.summary}</p>
              </div>
            ))}
          </div>
          {ownerPromoAfterPackages('captive')}
          <input className="input-field text-center mb-4" readOnly placeholder={t('phonePh')} value="677123456" />
          <button type="button" className="btn-primary w-full py-3.5" style={accentStyle}>
            {t('pay', { amount: '500' })}
          </button>
        </PortalCard>
      </PortalShell>
    );
  }

  if (state === 'pre-pay-voucher') {
    return (
      <PortalShell
        branding={branding}
        supportWhatsApp={mock.supportWhatsApp}
        locationName={mock.locationName}
        promosBelowCard={promosBelow('captive')}
        messagingMode="captive"
      >
        <PortalCard>
          <header className="text-center mb-6">
            <h1 className="text-xl font-semibold text-navy">{mock.locationName}</h1>
          </header>
          <div className="flex rounded-lg bg-surface-muted border border-gray-200 p-0.5 mb-6">
            <span className="flex-1 py-2.5 text-center text-xs text-navy/50">{t('payTab')}</span>
            <span className="flex-1 py-2.5 text-center text-xs font-medium bg-white rounded-md border border-gray-200 shadow-sm flex items-center justify-center gap-1">
              <Ticket className="w-3.5 h-3.5" /> {t('voucherTab')}
            </span>
            <span className="flex-1 py-2.5 text-center text-xs text-navy/50">{t('resumeTab')}</span>
          </div>
          <p className="text-xs text-center text-navy/50 mb-4">{t('voucherTabHint')}</p>
          <input className="input-field text-center font-mono mb-3" readOnly value="SPAI-DEMO-0001" />
          <input className="input-field text-center font-mono mb-4" readOnly value="123456" />
          <button type="button" className="btn-primary w-full py-3.5" style={accentStyle}>
            {t('redeem')}
          </button>
        </PortalCard>
      </PortalShell>
    );
  }

  if (state === 'payment-waiting') {
    return (
      <PortalShell
        branding={branding}
        supportWhatsApp={mock.supportWhatsApp}
        locationName={mock.locationName}
        promosBelowCard={promosBelow('captive')}
        messagingMode="captive"
      >
        <PortalCard className="text-center py-8">
          <div className="sr-only" aria-live="polite">{t('waitingTitle')}</div>
          <Loader className="w-10 h-10 animate-spin text-brand mx-auto" />
          <h1 className="text-lg font-semibold text-navy mt-5">{t('waitingTitle')}</h1>
          <p className="text-navy/60 mt-2 text-sm">{t('waitingBody')}</p>
          <button type="button" className="btn-primary w-full py-3 mt-6" style={accentStyle}>
            {t('checkStatus')}
          </button>
        </PortalCard>
      </PortalShell>
    );
  }

  const accessReady = (accessClass) => (
    <PortalShell
      branding={branding}
      supportWhatsApp={mock.supportWhatsApp}
      locationName={mock.locationName}
      promosBelowCard={promosBelow('online')}
      messagingMode="online"
    >
      <PortalCard className="text-center">
        <CheckCircle className="w-8 h-8 text-signal mx-auto" />
        <h1 className="text-xl font-semibold text-navy mt-4">{t('accessReady')}</h1>
        <p className="text-navy/55 mt-1 text-sm">24 Hours</p>
        {ownerSlides?.length > 0 ? (
          <div className="mt-5 mb-1 text-left">
            <OwnerPromoPlacement
              slides={ownerSlides}
              ownerBrandName={branding.brandName}
              locationName={mock.locationName}
              messagingMode="online"
            />
          </div>
        ) : null}
        <PortalMediaAccessTile
          accessClass={accessClass}
          mediaDisplayName="Lounge TV"
          mediaEndpointUrl="http://10.10.0.5:8096"
        />
        <motionMockCreds />
      </PortalCard>
    </PortalShell>
  );

  if (state === 'access-ready-internet') return accessReady('INTERNET_ONLY');
  if (state === 'access-ready-media-only') return accessReady('MEDIA_ONLY');
  if (state === 'access-ready-combo') return accessReady('COMBO');

  return (
    <PortalShell branding={branding} locationName={mock.locationName}>
      <PortalCard className="text-center py-10">
        <p className="text-navy/60">Unknown preview state</p>
      </PortalCard>
    </PortalShell>
  );
}

function motionMockCreds() {
  const { t } = useTranslation('portal');
  return (
    <div className="mt-6 p-4 rounded-lg bg-surface-muted border border-gray-200 text-left text-sm">
      <p className="text-navy/50 text-xs font-medium">{t('username')}</p>
      <p className="font-mono font-semibold text-navy">677123456</p>
      <p className="text-navy/50 text-xs font-medium mt-3">{t('wifiPin')}</p>
      <p className="font-mono font-semibold text-brand">482910</p>
    </div>
  );
}