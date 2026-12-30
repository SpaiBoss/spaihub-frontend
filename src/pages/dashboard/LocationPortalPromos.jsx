import { useEffect, useRef, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import api from '../../services/api';
import { isPortalPromosEnabled } from '../../utils/portalPromoFlags';
import { Button, Card, Input, Modal } from '../../components/ui';
import PageHeader from '../../components/patterns/PageHeader';
import SectionBlock from '../../components/patterns/SectionBlock';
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
  const [openSlide, setOpenSlide] = useState(0);
  const [showPreviewMobile, setShowPreviewMobile] = useState(false);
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
      const { data } = await api.post(`/api/owner/locations/${locationId}/portal-promos/image`, {
        dataUrl,
      });
      const next = [...slides];
      next[idx] = { ...next[idx], imageKey: data.imageKey, imageUrl: data.imageUrl };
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
    setOpenSlide(Math.max(0, Math.min(idx, normalized.length - 1)));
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

  return (
    <div className="max-w-2xl space-y-8">
      <PageHeader
        backTo="/dashboard/locations"
        backLabel={`← ${t('portalPromos.backLocations')}`}
        title={t('portalPromos.title')}
        description={t('portalPromos.subtitle', { price: data?.priceXaf?.toLocaleString() })}
      />

      <Card className="p-5 space-y-4">
        <SectionBlock title={t('portalPromos.subscription')} lead={t('portalPromos.walletLine', { balance: wallet.toLocaleString() })}>
          <p className="text-sm text-navy/70 flex flex-wrap items-center gap-2">
            <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${statusBadge}`}>{status}</span>
          </p>
          {data?.subscription?.nextRenewalAt ? (
            <p className="text-sm text-navy/55">
              {t('portalPromos.nextRenewal', { date: new Date(data.subscription.nextRenewalAt).toLocaleDateString() })}
            </p>
          ) : null}
          <p className="text-xs text-navy/50">{t('portalPromos.cancelPolicy')}</p>
          {!active ? (
            <Button
              onClick={() => setShowSubscribeConfirm(true)}
              disabled={subscribing || !data?.portalPromosAllowed || insufficient}
              className="w-full sm:w-auto"
            >
              {t('portalPromos.subscribe', { price })}
            </Button>
          ) : (
            <Button variant="secondary" onClick={() => setShowCancelConfirm(true)} className="w-full sm:w-auto">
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
        </SectionBlock>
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

      {active ? (
        <div className="lg:grid lg:grid-cols-2 lg:gap-8 lg:items-start">
          <Card className="p-5 space-y-3">
            <SectionBlock title={t('portalPromos.slidesTitle')} lead={t('portalPromos.slidesLead')} />
            {slides.slice(0, 3).map((slide, idx) => (
              <details
                key={slide.id || `slide-${idx}`}
                open={openSlide === idx}
                className="rounded-lg border border-gray-200 bg-white group"
                onToggle={(e) => {
                  if (e.target.open) setOpenSlide(idx);
                }}
              >
                <summary className="cursor-pointer list-none px-4 py-3 font-medium text-navy flex justify-between items-center gap-2">
                  <span className="flex items-center gap-2 min-w-0">
                    <span className="shrink-0">{t('portalPromos.slideNumber', { n: idx + 1 })}</span>
                    {slide.title?.trim() ? (
                      <span className="text-xs font-normal text-navy/45 truncate">{slide.title}</span>
                    ) : null}
                  </span>
                  <button
                    type="button"
                    className="shrink-0 inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 min-h-[36px]"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      requestRemoveSlide(idx);
                    }}
                    disabled={removingSlide || saving}
                    aria-label={t('portalPromos.removeSlide')}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">{t('portalPromos.removeSlide')}</span>
                  </button>
                </summary>
                <div className="px-4 pb-4 space-y-3 border-t border-gray-100 pt-3">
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
                  <div className="rounded-lg border border-dashed border-brand/25 bg-surface-muted/30 p-3 space-y-2">
                    <p className="text-sm font-semibold text-navy">{t('portalPromos.slideImage')}</p>
                    <p className="text-xs text-navy/55 leading-relaxed">{t('portalPromos.slideImageHint')}</p>
                    {slide.imageUrl ? (
                      <div className="flex items-center gap-3">
                        <img src={slide.imageUrl} alt="" className="w-20 h-20 rounded-lg object-cover border border-gray-200" />
                        <div className="flex flex-col gap-2">
                          <Button type="button" variant="secondary" disabled={uploadingIdx === idx} onClick={() => fileRefs.current[idx]?.click()}>
                            {t('portalPromos.replaceImage')}
                          </Button>
                          <Button
                            type="button"
                            variant="secondary"
                            onClick={() => {
                              const next = [...slides];
                              next[idx] = { ...next[idx], imageKey: '', imageUrl: '' };
                              setSlides(next);
                            }}
                          >
                            {t('portalPromos.removeImage')}
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <Button type="button" variant="secondary" disabled={uploadingIdx === idx} onClick={() => fileRefs.current[idx]?.click()}>
                        {uploadingIdx === idx ? t('portalPromos.imageUploading') : t('portalPromos.chooseImage')}
                      </Button>
                    )}
                    <input
                      ref={(el) => {
                        fileRefs.current[idx] = el;
                      }}
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="sr-only"
                      disabled={uploadingIdx === idx}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) uploadSlideImage(idx, file);
                      }}
                    />
                  </div>
                  <label className="block text-sm">
                    <span className="label-field">{t('portalPromos.slideCta')}</span>
                    <select
                      className="select-field w-full mt-1"
                      value={slide.ctaType}
                      onChange={(e) => {
                        const next = [...slides];
                        next[idx] = { ...next[idx], ctaType: e.target.value };
                        setSlides(next);
                      }}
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
                    onChange={(e) => {
                      const next = [...slides];
                      next[idx] = { ...next[idx], ctaValue: e.target.value };
                      setSlides(next);
                    }}
                  />
                  {slide.ctaType === 'whatsapp' ? (
                    <Input
                      label={t('portalPromos.slideWaMessage')}
                      value={slide.ctaMessage || ''}
                      placeholder={t('portalPromos.slideWaMessagePlaceholder')}
                      onChange={(e) => {
                        const next = [...slides];
                        next[idx] = { ...next[idx], ctaMessage: e.target.value };
                        setSlides(next);
                      }}
                    />
                  ) : null}
                  <Button
                    type="button"
                    variant="secondary"
                    className="w-full !text-red-700 !border-red-200 hover:!bg-red-50"
                    disabled={removingSlide || saving}
                    onClick={() => requestRemoveSlide(idx)}
                  >
                    <Trash2 className="w-4 h-4 inline-block mr-1.5 align-text-bottom" />
                    {t('portalPromos.removeSlide')}
                  </Button>
                </div>
              </details>
            ))}
            {slides.length < 3 ? (
              <Button type="button" variant="secondary" onClick={() => setSlides([...slides, { ...EMPTY_SLIDE }])}>
                {t('portalPromos.addSlide')}
              </Button>
            ) : null}
            <Button onClick={saveSlides} disabled={saving} className="w-full">
              {saving ? t('portalPromos.saving') : t('portalPromos.saveSlides')}
            </Button>
          </Card>

          <div className="mt-6 lg:mt-0">
            <button
              type="button"
              className="lg:hidden text-sm font-medium text-brand mb-3"
              onClick={() => setShowPreviewMobile((v) => !v)}
            >
              {showPreviewMobile ? t('portalPromos.hidePreview') : t('portalPromos.previewOnPortal')}
            </button>
            <Card className={`p-5 lg:sticky lg:top-6 ${showPreviewMobile ? 'block' : 'hidden'} lg:block`}>
              <p className="text-xs font-semibold uppercase tracking-wide text-navy/45 mb-3">{t('portalPromos.previewOnPortal')}</p>
              {previewSlides.length ? (
                <PromoCarousel
                  slides={previewSlides}
                  ownerBrandName={data?.brandName}
                  locationName={data?.locationName}
                  messagingMode="captive"
                />
              ) : (
                <p className="text-sm text-navy/50">{t('portalPromos.previewEmpty')}</p>
              )}
            </Card>
          </div>
        </div>
      ) : null}
    </div>
  );
}