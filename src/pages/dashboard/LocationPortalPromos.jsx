import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import api from '../../services/api';
import { isPortalPromosEnabled } from '../../utils/portalPromoFlags';
import { Button, Card, Input, Modal } from '../../components/ui';

const EMPTY_SLIDE = { title: '', subtitle: '', ctaType: 'whatsapp', ctaValue: '', imageKey: '' };

export default function LocationPortalPromos() {
  const { locationId } = useParams();
  const { t } = useTranslation('owner');
  const [data, setData] = useState(null);
  const [slides, setSlides] = useState([{ ...EMPTY_SLIDE }]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [subscribing, setSubscribing] = useState(false);
  const [showSubscribeConfirm, setShowSubscribeConfirm] = useState(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);

  function load() {
    setLoading(true);
    api
      .get(`/api/owner/locations/${locationId}/portal-promos`)
      .then(({ data: d }) => {
        setData(d);
        if (d.slides?.length) setSlides(d.slides.map((s) => ({ ...s, imageKey: s.imageUrl ? s.imageKey : '' })));
      })
      .catch(() => toast.error(t('portalPromos.loadFailed')))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
  }, [locationId]);

  async function confirmSubscribe() {
    setSubscribing(true);
    try {
      await api.post(`/api/owner/locations/${locationId}/portal-promos/subscribe`);
      toast.success(t('portalPromos.subscribed'));
      setShowSubscribeConfirm(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.error || t('portalPromos.subscribeFailed'));
    } finally {
      setSubscribing(false);
    }
  }

  async function confirmCancel() {
    try {
      await api.post(`/api/owner/locations/${locationId}/portal-promos/cancel`);
      toast.success(t('portalPromos.cancelled'));
      setShowCancelConfirm(false);
      load();
    } catch {
      toast.error(t('portalPromos.cancelFailed'));
    }
  }

  async function saveSlides() {
    setSaving(true);
    try {
      const payload = slides
        .filter((s) => s.title?.trim() && s.ctaValue?.trim())
        .slice(0, 3)
        .map(({ title, subtitle, ctaType, ctaValue, imageKey }) => ({
          title,
          subtitle,
          ctaType,
          ctaValue,
          imageKey: imageKey || undefined,
        }));
      await api.patch(`/api/owner/locations/${locationId}/portal-promos`, { slides: payload });
      toast.success(t('portalPromos.saved'));
      load();
    } catch (err) {
      toast.error(err.response?.data?.error || t('portalPromos.saveFailed'));
    } finally {
      setSaving(false);
    }
  }

  if (!isPortalPromosEnabled()) {
    return (
      <Card className="p-6">
        <p className="text-navy/60 text-sm">{t('portalPromos.featureOff')}</p>
        <Link to="/dashboard/locations" className="text-brand text-sm mt-4 inline-block">
          ← {t('portalPromos.backLocations')}
        </Link>
      </Card>
    );
  }

  if (loading) {
    return <p className="text-navy/50 text-sm">{t('portalPromos.loading')}</p>;
  }

  const active = data?.subscription?.status === 'ACTIVE' || data?.subscription?.status === 'COMP';
  const price = data?.priceXaf ?? 2000;
  const wallet = data?.walletBalanceXaf ?? 0;
  const insufficient = wallet < price;

  return (
    <div className="max-w-lg space-y-6">
      <div>
        <Link to="/dashboard/locations" className="text-sm text-brand">
          ← {t('portalPromos.backLocations')}
        </Link>
        <h1 className="text-xl font-semibold text-navy mt-2">{t('portalPromos.title')}</h1>
        <p className="text-sm text-navy/55 mt-1">{t('portalPromos.subtitle', { price: data?.priceXaf?.toLocaleString() })}</p>
      </div>

      <Card className="p-5 space-y-3">
        <p className="text-sm font-medium text-navy">{t('portalPromos.subscription')}</p>
        <p className="text-sm text-navy/60">
          {t('portalPromos.status', { status: data?.subscription?.status || 'CANCELLED' })}
          {data?.subscription?.nextRenewalAt
            ? ` · ${t('portalPromos.nextRenewal', { date: new Date(data.subscription.nextRenewalAt).toLocaleDateString() })}`
            : ''}
        </p>
        <p className="text-xs text-navy/50">{t('portalPromos.cancelPolicy')}</p>
        {!active ? (
          <Button
            onClick={() => setShowSubscribeConfirm(true)}
            disabled={subscribing || !data?.portalPromosAllowed || insufficient}
            className="w-full"
          >
            {t('portalPromos.subscribe', { price })}
          </Button>
        ) : (
          <Button variant="secondary" onClick={() => setShowCancelConfirm(true)} className="w-full">
            {t('portalPromos.cancelSub')}
          </Button>
        )}
        {insufficient && !active ? (
          <p className="text-xs text-amber-800 bg-amber-50 border border-amber-100 rounded-lg px-3 py-2">
            {t('portalPromos.insufficientWallet', {
              balance: wallet.toLocaleString(),
              price: price.toLocaleString(),
            })}
          </p>
        ) : null}
      </Card>

      <Modal
        open={showSubscribeConfirm}
        onClose={() => !subscribing && setShowSubscribeConfirm(false)}
        title={t('portalPromos.confirmSubscribeTitle')}
      >
        <p className="text-sm text-navy/70 leading-relaxed">{t('portalPromos.confirmSubscribeBody', { price: price.toLocaleString() })}</p>
        <p className="text-sm text-navy/60 mt-3">
          {t('portalPromos.confirmSubscribeWallet', {
            balance: wallet.toLocaleString(),
            after: (wallet - price).toLocaleString(),
          })}
        </p>
        <p className="text-xs text-navy/45 mt-3">{t('portalPromos.confirmSubscribeRenew')}</p>
        <div className="flex gap-2 mt-5">
          <Button variant="secondary" className="flex-1" disabled={subscribing} onClick={() => setShowSubscribeConfirm(false)}>
            {t('portalPromos.confirmNo')}
          </Button>
          <Button className="flex-1" disabled={subscribing} onClick={confirmSubscribe}>
            {subscribing ? t('portalPromos.subscribing') : t('portalPromos.confirmYes')}
          </Button>
        </div>
      </Modal>

      <Modal
        open={showCancelConfirm}
        onClose={() => setShowCancelConfirm(false)}
        title={t('portalPromos.confirmCancelTitle')}
      >
        <p className="text-sm text-navy/70 leading-relaxed">{t('portalPromos.confirmCancelBody')}</p>
        <div className="flex gap-2 mt-5">
          <Button variant="secondary" className="flex-1" onClick={() => setShowCancelConfirm(false)}>
            {t('portalPromos.confirmNo')}
          </Button>
          <Button variant="secondary" className="flex-1" onClick={confirmCancel}>
            {t('portalPromos.confirmCancelYes')}
          </Button>
        </div>
      </Modal>

      {active ? (
        <Card className="p-5 space-y-4">
          <p className="text-sm font-medium text-navy">{t('portalPromos.slidesTitle')}</p>
          {slides.slice(0, 3).map((slide, idx) => (
            <div key={idx} className="border border-gray-100 rounded-lg p-3 space-y-2">
              <Input
                label={t('portalPromos.slideTitle')}
                value={slide.title}
                onChange={(e) => {
                  const next = [...slides];
                  next[idx] = { ...next[idx], title: e.target.value };
                  setSlides(next);
                }}
              />
              <Input
                label={t('portalPromos.slideSubtitle')}
                value={slide.subtitle || ''}
                onChange={(e) => {
                  const next = [...slides];
                  next[idx] = { ...next[idx], subtitle: e.target.value };
                  setSlides(next);
                }}
              />
              <select
                className="input-field w-full"
                value={slide.ctaType}
                onChange={(e) => {
                  const next = [...slides];
                  next[idx] = { ...next[idx], ctaType: e.target.value };
                  setSlides(next);
                }}
              >
                <option value="whatsapp">WhatsApp</option>
                <option value="url">URL</option>
              </select>
              <Input
                label={t('portalPromos.slideCta')}
                value={slide.ctaValue}
                onChange={(e) => {
                  const next = [...slides];
                  next[idx] = { ...next[idx], ctaValue: e.target.value };
                  setSlides(next);
                }}
              />
            </div>
          ))}
          {slides.length < 3 ? (
            <Button
              type="button"
              variant="secondary"
              onClick={() => setSlides([...slides, { ...EMPTY_SLIDE }])}
            >
              {t('portalPromos.addSlide')}
            </Button>
          ) : null}
          <Button onClick={saveSlides} disabled={saving} className="w-full">
            {saving ? t('portalPromos.saving') : t('portalPromos.saveSlides')}
          </Button>
        </Card>
      ) : null}
    </div>
  );
}