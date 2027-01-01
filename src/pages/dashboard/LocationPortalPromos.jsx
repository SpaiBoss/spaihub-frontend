import { useEffect, useRef, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Plus, Trash2, Wallet } from 'lucide-react';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import api from '../../services/api';
import { isPortalPromosEnabled } from '../../utils/portalPromoFlags';
import { Button, Card, Input, Modal } from '../../components/ui';
import PageHeader from '../../components/patterns/PageHeader';
import { PromoCarousel } from '../../components/patterns';

const EMPTY_SLIDE = {
  title: '',
  subtitle: '',
  ctaType: 'tel',
  ctaValue: '',
  ctaMessage: '',
  imageKey: '',
  imageUrl: '',
};

function LoadingSkeleton() {
  return (
    <div className="max-w-6xl space-y-6 animate-pulse" aria-hidden>
      <div className="h-4 bg-gray-100 rounded w-32" />
      <div className="h-9 bg-gray-100 rounded w-2/5 max-w-xs" />
      <div className="h-20 bg-gray-100 rounded-xl" />
      <div className="h-96 bg-gray-100 rounded-xl" />
    </div>
  );
}

function SlideTabBar({ slides, activeIdx, onSelect, onAdd, canAdd, t }) {
  return (
    <div
      className="flex items-center gap-1 px-2 sm:px-3 pt-2 pb-0 border-b border-gray-100 bg-gray-50/80 overflow-x-auto scrollbar-thin"
      role="tablist"
      aria-label={t('portalPromos.slideTabsAria')}
    >
      {slides.slice(0, 3).map((slide, idx) => {
        const selected = activeIdx === idx;
        return (
          <button
            key={slide.id || `tab-${idx}`}
            type="button"
            role="tab"
            aria-selected={selected}
            id={`portal-promo-tab-${idx}`}
            aria-controls={`portal-promo-panel-${idx}`}
            className={`shrink-0 min-h-[44px] px-3 sm:px-4 py-2 text-sm font-medium rounded-t-lg border border-b-0 transition-colors ${
              selected
                ? 'bg-white text-navy border-gray-200 shadow-sm -mb-px z-[1]'
                : 'text-navy/55 border-transparent hover:text-navy hover:bg-white/60'
            }`}
            onClick={() => onSelect(idx)}
          >
            <span>{t('portalPromos.slideNumber', { n: idx + 1 })}</span>
            {slide.title?.trim() ? (
              <span className="hidden md:inline font-normal text-navy/45 ml-1.5 max-w-[9rem] truncate align-bottom">
                {slide.title.trim()}
              </span>
            ) : null}
          </button>
        );
      })}
      {canAdd ? (
        <button
          type="button"
          className="shrink-0 min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg text-navy/55 hover:text-brand hover:bg-white/80 mb-1"
          onClick={onAdd}
          aria-label={t('portalPromos.addSlide')}
        >
          <Plus className="w-5 h-5" strokeWidth={2} />
        </button>
      ) : null}
    </div>
  );
}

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
  const [uploadingIdx, setUploadingIdx] = useState(null);
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const [removeSlideIdx, setRemoveSlideIdx] = useState(null);
  const [removingSlide, setRemovingSlide] = useState(false);
  const fileRefs = useRef([]);

  function load() {
    setLoading(true);
    api
      .get(`/api/owner/locations/${locationId}/portal-promos`)
      .then(({ data: d }) => {
        setData(d);
        if (d.slides?.length) {
          setSlides(
            d.slides.map((s) => ({
              ...s,
              ctaMessage: s.ctaMessage || '',
              imageKey: s.imageKey || '',
              imageUrl: s.imageUrl || '',
            }))
          );
        } else {
          setSlides([{ ...EMPTY_SLIDE }]);
        }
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

  async function uploadSlideImage(idx, file) {
    if (!file || file.size > 512 * 1024) {
      toast.error(t('portalPromos.imageTooBig'));
      return;
    }
    setUploadingIdx(idx);
    try {
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      const { data: upload } = await api.post(`/api/owner/locations/${locationId}/portal-promos/image`, {
        dataUrl,
      });
      const next = [...slides];
      next[idx] = { ...next[idx], imageKey: upload.imageKey, imageUrl: upload.imageUrl };
      setSlides(next);
      toast.success(t('portalPromos.imageUploaded'));
    } catch (err) {
      toast.error(err.response?.data?.error || t('portalPromos.imageUploadFailed'));
    } finally {
      setUploadingIdx(null);
      if (fileRefs.current[idx]) fileRefs.current[idx].value = '';
    }
  }

  function slidesToPayload(list) {
    return list
      .filter((s) => s.title?.trim() && s.ctaValue?.trim())
      .slice(0, 3)
      .map(({ title, subtitle, ctaType, ctaValue, ctaMessage, imageKey }) => ({
        title,
        subtitle,
        ctaType,
        ctaValue,
        ctaMessage: ctaMessage?.trim() || undefined,
        imageKey: imageKey || undefined,
      }));
  }

  async function persistSlides(list) {
    const payload = slidesToPayload(list);
    await api.patch(`/api/owner/locations/${locationId}/portal-promos`, { slides: payload });
  }

  async function saveSlides() {
    setSaving(true);
    try {
      await persistSlides(slides);
      toast.success(t('portalPromos.saved'));
      load();
    } catch (err) {
      toast.error(err.response?.data?.error || t('portalPromos.saveFailed'));
    } finally {
      setSaving(false);
    }
  }

  function slideHasContent(slide) {
    return Boolean(slide?.title?.trim() || slide?.ctaValue?.trim() || slide?.imageKey || slide?.imageUrl);
  }

  function requestRemoveSlide(idx) {
    const slide = slides[idx];
    if (slideHasContent(slide)) {
      setRemoveSlideIdx(idx);
      return;
    }
    removeSlideAt(idx);
  }

  async function removeSlideAt(idx) {
    const next = slides.filter((_, i) => i !== idx);
    const normalized = next.length ? next : [{ ...EMPTY_SLIDE }];
    setSlides(normalized);
    setActiveSlideIdx(Math.max(0, Math.min(idx, normalized.length - 1)));
    setRemovingSlide(true);
    try {
      await persistSlides(normalized);
      toast.success(t('portalPromos.slideRemoved'));
      load();
    } catch (err) {
      toast.error(err.response?.data?.error || t('portalPromos.saveFailed'));
      load();
    } finally {
      setRemovingSlide(false);
      setRemoveSlideIdx(null);
    }
  }

  function addSlide() {
    if (slides.length >= 3) return;
    const next = [...slides, { ...EMPTY_SLIDE }];
    setSlides(next);
    setActiveSlideIdx(next.length - 1);
  }

  function updateSlideField(idx, patch) {
    const next = [...slides];
    next[idx] = { ...next[idx], ...patch };
    setSlides(next);
  }

  if (!isPortalPromosEnabled()) {
    return (
      <Card className="p-6 max-w-2xl">
        <p className="text-navy/60 text-sm">{t('portalPromos.featureOff')}</p>
        <Link to="/dashboard/locations" className="text-brand text-sm mt-4 inline-block">
          ← {t('portalPromos.backLocations')}
        </Link>
      </Card>
    );
  }

  if (loading) {
    return <LoadingSkeleton />;
  }

  const active = data?.subscription?.status === 'ACTIVE' || data?.subscription?.status === 'COMP';
  const price = data?.priceXaf ?? 2000;
  const wallet = data?.walletBalanceXaf ?? 0;
  const insufficient = wallet < price;
  const status = data?.subscription?.status || 'CANCELLED';
  const previewSlides = slides
    .filter((s) => s.title?.trim())
    .slice(0, 3)
    .map((s, i) => ({ ...s, id: s.id || `draft-${i}` }));

  const statusBadge =
    status === 'ACTIVE' || status === 'COMP'
      ? 'bg-signal/15 text-signal'
      : status === 'PAST_DUE'
        ? 'bg-amber-100 text-amber-900'
        : 'bg-gray-100 text-navy/55';

  const pageDescription = data?.locationName
    ? t('portalPromos.subtitleAtLocation', {
        name: data.locationName,
        price: (data?.priceXaf ?? 2000).toLocaleString(),
      })
    : t('portalPromos.subtitle', { price: (data?.priceXaf ?? 2000).toLocaleString() });

  const slide = slides[activeSlideIdx] ?? slides[0];
  const slideIdx = Math.min(activeSlideIdx, Math.max(0, slides.length - 1));

  return (
    <div className="max-w-6xl space-y-5 sm:space-y-6">
      <PageHeader
        backTo="/dashboard/locations"
        backLabel={`← ${t('portalPromos.backLocations')}`}
        title={t('portalPromos.title')}
        description={pageDescription}
      />

      <div className="rounded-xl border border-gray-200 bg-white shadow-sm px-4 py-4 sm:px-5 sm:py-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-navy/70 min-w-0">
            <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${statusBadge}`}>{status}</span>
            <span className="inline-flex items-center gap-1.5 text-navy/60">
              <Wallet className="w-4 h-4 shrink-0 text-navy/40" aria-hidden />
              {t('portalPromos.walletShort', { balance: wallet.toLocaleString() })}
            </span>
            {data?.subscription?.nextRenewalAt ? (
              <span className="text-navy/55">
                {t('portalPromos.nextRenewal', { date: new Date(data.subscription.nextRenewalAt).toLocaleDateString() })}
              </span>
            ) : null}
          </div>
          <div className="flex flex-col sm:flex-row gap-2 shrink-0 w-full lg:w-auto">
            {!active ? (
              <Button
                onClick={() => setShowSubscribeConfirm(true)}
                disabled={subscribing || !data?.portalPromosAllowed || insufficient}
                className="w-full sm:w-auto min-h-[44px]"
              >
                {t('portalPromos.subscribe', { price })}
              </Button>
            ) : (
              <Button variant="secondary" onClick={() => setShowCancelConfirm(true)} className="w-full sm:w-auto min-h-[44px]">
                {t('portalPromos.cancelSub')}
              </Button>
            )}
          </div>
        </div>
        {insufficient && !active ? (
          <p className="text-xs text-amber-900 bg-amber-50 border border-amber-100 rounded-lg px-3 py-2 mt-3 leading-relaxed">
            {t('portalPromos.insufficientWallet', {
              balance: wallet.toLocaleString(),
              price: price.toLocaleString(),
            })}
          </p>
        ) : null}
        <p className="text-xs text-navy/45 mt-3 leading-relaxed">{t('portalPromos.cancelPolicy')}</p>
      </div>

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

      <Modal
        open={removeSlideIdx != null}
        onClose={() => !removingSlide && setRemoveSlideIdx(null)}
        title={t('portalPromos.confirmRemoveSlideTitle')}
      >
        <p className="text-sm text-navy/70 leading-relaxed">
          {t('portalPromos.confirmRemoveSlideBody', {
            title: slides[removeSlideIdx ?? 0]?.title?.trim() || t('portalPromos.slideNumber', { n: (removeSlideIdx ?? 0) + 1 }),
          })}
        </p>
        <div className="flex gap-2 mt-5">
          <Button variant="secondary" className="flex-1" disabled={removingSlide} onClick={() => setRemoveSlideIdx(null)}>
            {t('portalPromos.confirmNo')}
          </Button>
          <Button
            className="flex-1 bg-red-600 hover:bg-red-700"
            disabled={removingSlide}
            onClick={() => removeSlideIdx != null && removeSlideAt(removeSlideIdx)}
          >
            {removingSlide ? t('portalPromos.removingSlide') : t('portalPromos.confirmRemoveSlideYes')}
          </Button>
        </div>
      </Modal>

      {!active ? (
        <Card className="p-6 sm:p-8 text-center max-w-2xl">
          <p className="text-sm text-navy/60 leading-relaxed">{t('portalPromos.inactiveLead')}</p>
          <Button
            className="mt-5 w-full sm:w-auto min-h-[44px]"
            disabled={subscribing || !data?.portalPromosAllowed || insufficient}
            onClick={() => setShowSubscribeConfirm(true)}
          >
            {t('portalPromos.subscribe', { price })}
          </Button>
        </Card>
      ) : null}

      {active ? (
        <div className="grid xl:grid-cols-[minmax(0,1fr)_min(340px,36%)] gap-5 sm:gap-6 items-start">
          <Card className="overflow-hidden p-0">
            <div className="px-4 sm:px-5 pt-4 pb-1 border-b border-gray-100">
              <h2 className="text-base font-semibold text-navy">{t('portalPromos.slidesTitle')}</h2>
              <p className="text-xs text-navy/50 mt-0.5 leading-relaxed">{t('portalPromos.slidesLead')}</p>
            </div>

            <SlideTabBar
              slides={slides}
              activeIdx={slideIdx}
              onSelect={setActiveSlideIdx}
              onAdd={addSlide}
              canAdd={slides.length < 3}
              t={t}
            />

            <div
              role="tabpanel"
              id={`portal-promo-panel-${slideIdx}`}
              aria-labelledby={`portal-promo-tab-${slideIdx}`}
              className="p-4 sm:p-5 space-y-4"
            >
              <div className="grid sm:grid-cols-2 gap-3 sm:gap-4">
                <Input
                  label={t('portalPromos.slideTitle')}
                  value={slide.title}
                  onChange={(e) => updateSlideField(slideIdx, { title: e.target.value })}
                />
                <Input
                  label={t('portalPromos.slideSubtitle')}
                  value={slide.subtitle || ''}
                  onChange={(e) => updateSlideField(slideIdx, { subtitle: e.target.value })}
                />
              </div>

              <div className="grid md:grid-cols-[auto_minmax(0,1fr)] gap-4 items-start rounded-xl border border-gray-100 bg-gray-50/50 p-3 sm:p-4">
                <div className="flex md:flex-col items-center gap-3">
                  {slide.imageUrl ? (
                    <img
                      src={slide.imageUrl}
                      alt=""
                      className="w-20 h-20 sm:w-24 sm:h-24 rounded-lg object-cover border border-gray-200 bg-white shrink-0"
                    />
                  ) : (
                    <div
                      className="w-20 h-20 sm:w-24 sm:h-24 rounded-lg border border-dashed border-gray-200 bg-white flex items-center justify-center text-xs text-navy/40 text-center px-2 shrink-0"
                      aria-hidden
                    >
                      {t('portalPromos.slideImage')}
                    </div>
                  )}
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      disabled={uploadingIdx === slideIdx}
                      onClick={() => fileRefs.current[slideIdx]?.click()}
                    >
                      {slide.imageUrl ? t('portalPromos.replaceImage') : uploadingIdx === slideIdx ? t('portalPromos.imageUploading') : t('portalPromos.chooseImage')}
                    </Button>
                    {slide.imageUrl ? (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => updateSlideField(slideIdx, { imageKey: '', imageUrl: '' })}
                      >
                        {t('portalPromos.removeImage')}
                      </Button>
                    ) : null}
                  </div>
                  <input
                    ref={(el) => {
                      fileRefs.current[slideIdx] = el;
                    }}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="sr-only"
                    disabled={uploadingIdx === slideIdx}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) uploadSlideImage(slideIdx, file);
                    }}
                  />
                </div>
                <p className="text-xs text-navy/50 leading-relaxed md:pt-1">{t('portalPromos.slideImageHint')}</p>
              </div>

              <div className="grid sm:grid-cols-2 gap-3 sm:gap-4">
                <label className="block text-sm sm:col-span-2">
                  <span className="label-field">{t('portalPromos.slideCta')}</span>
                  <select
                    className="select-field w-full mt-1"
                    value={slide.ctaType}
                    onChange={(e) => updateSlideField(slideIdx, { ctaType: e.target.value })}
                  >
                    <option value="tel">{t('portalPromos.ctaTel')}</option>
                    <option value="whatsapp">{t('portalPromos.ctaWhatsApp')}</option>
                    <option value="url">{t('portalPromos.ctaUrl')}</option>
                  </select>
                </label>
                <Input
                  label={
                    slide.ctaType === 'tel'
                      ? t('portalPromos.slideCtaTel')
                      : slide.ctaType === 'whatsapp'
                        ? t('portalPromos.slideCtaWhatsApp')
                        : t('portalPromos.slideCtaUrl')
                  }
                  value={slide.ctaValue}
                  onChange={(e) => updateSlideField(slideIdx, { ctaValue: e.target.value })}
                />
                {slide.ctaType === 'whatsapp' ? (
                  <Input
                    label={t('portalPromos.slideWaMessage')}
                    value={slide.ctaMessage || ''}
                    placeholder={t('portalPromos.slideWaMessagePlaceholder')}
                    onChange={(e) => updateSlideField(slideIdx, { ctaMessage: e.target.value })}
                  />
                ) : (
                  <div className="hidden sm:block" aria-hidden />
                )}
              </div>

              <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3 pt-2 border-t border-gray-100">
                <Button
                  type="button"
                  variant="ghost"
                  className="!text-red-600 hover:!bg-red-50 min-h-[44px] justify-center sm:justify-start"
                  disabled={removingSlide || saving}
                  onClick={() => requestRemoveSlide(slideIdx)}
                >
                  <Trash2 className="w-4 h-4 mr-1.5 shrink-0" />
                  {t('portalPromos.removeSlide')}
                </Button>
                <Button onClick={saveSlides} disabled={saving} className="w-full sm:w-auto min-h-[44px] sm:min-w-[10rem]">
                  {saving ? t('portalPromos.saving') : t('portalPromos.saveSlides')}
                </Button>
              </div>
            </div>
          </Card>

          <aside className="xl:sticky xl:top-[5.5rem]">
            <Card className="p-4 sm:p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-navy/45 mb-3">{t('portalPromos.previewOnPortal')}</p>
              {previewSlides.length ? (
                <PromoCarousel
                  slides={previewSlides}
                  ownerBrandName={data?.brandName}
                  locationName={data?.locationName}
                  messagingMode="captive"
                />
              ) : (
                <p className="text-sm text-navy/50 py-6 text-center">{t('portalPromos.previewEmpty')}</p>
              )}
            </Card>
          </aside>
        </div>
      ) : null}
    </div>
  );
}