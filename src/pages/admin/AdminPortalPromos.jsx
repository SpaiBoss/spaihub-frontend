import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import { Megaphone, Pencil, Plus, Trash2 } from 'lucide-react';
import api from '../../services/api';
import { AdminGuard, AdminLayout } from './AdminLogin';
import { Button, Card, Input, Modal, StatCard } from '../../components/ui';
import { SectionBlock } from '../../components/patterns';
import AdminDataTable, { AdminTableCell, AdminTableRow } from '../../components/patterns/AdminDataTable';
import PromoOfferCard from '../../components/patterns/PromoOfferCard';
import { promoImageSrc } from '../../components/portal/promos/promoUtils';

const EMPTY_ITEM = {
  title: '',
  subtitle: '',
  ctaType: 'whatsapp',
  ctaValue: '',
  ctaMessage: '',
  sortOrder: 0,
  isActive: true,
  imageKey: '',
  imageUrl: '',
};

function summarizeAnalytics(aggregates = []) {
  const slots = {
    spaihub: { IMPRESSION: 0, CLICK: 0 },
    owner_carousel: { IMPRESSION: 0, CLICK: 0 },
  };
  for (const row of aggregates) {
    const slot = row.platformItemId ? 'spaihub' : row.ownerSlideId ? 'owner_carousel' : null;
    if (!slot || !row.eventType) continue;
    slots[slot][row.eventType] = (slots[slot][row.eventType] || 0) + (row._count || 0);
  }
  const impressions = slots.spaihub.IMPRESSION + slots.owner_carousel.IMPRESSION;
  const clicks = slots.spaihub.CLICK + slots.owner_carousel.CLICK;
  return { slots, impressions, clicks };
}

export default function AdminPortalPromos() {
  const { t } = useTranslation('admin');
  const [settings, setSettings] = useState(null);
  const [items, setItems] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [catalogModal, setCatalogModal] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [uploading, setUploading] = useState(false);

  function load() {
    setLoading(true);
    Promise.all([
      api.get('/api/admin/portal-promos/settings'),
      api.get('/api/admin/portal-promos/catalog'),
      api.get('/api/admin/portal-promos/subscriptions'),
      api.get('/api/admin/portal-promos/analytics?days=30'),
    ])
      .then(([s, c, sub, a]) => {
        setSettings(s.data);
        setItems(c.data.items || []);
        setSubscriptions(sub.data.subscriptions || []);
        setAnalytics(a.data);
      })
      .catch((err) => {
        if (err.response?.status === 404) {
          setSettings({ defaultPriceXaf: 2000, globalKillSwitch: false });
          setItems([]);
          toast.error(t('portalPromos.backendMissing'));
        } else toast.error(t('portalPromos.loadFailed'));
      })
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
  }, []);

  const analyticsSummary = useMemo(
    () => (analytics ? summarizeAnalytics(analytics.aggregates) : null),
    [analytics]
  );

  async function saveSettings() {
    try {
      const { data } = await api.patch('/api/admin/portal-promos/settings', settings);
      setSettings(data);
      toast.success(t('portalPromos.settingsSaved'));
    } catch {
      toast.error(t('portalPromos.saveFailed'));
    }
  }

  function openNewItem() {
    setCatalogModal({ ...EMPTY_ITEM, sortOrder: items.length });
  }

  function openEditItem(item) {
    setCatalogModal({
      id: item.id,
      title: item.title || '',
      subtitle: item.subtitle || '',
      ctaType: item.ctaType || 'whatsapp',
      ctaValue: item.ctaValue || '',
      ctaMessage: item.ctaMessage || '',
      sortOrder: item.sortOrder ?? 0,
      isActive: item.isActive !== false,
      imageKey: item.imageKey || '',
      imageUrl: item.imageUrl || '',
    });
  }

  async function saveCatalogItem() {
    if (!catalogModal?.title?.trim() || !catalogModal?.ctaValue?.trim()) {
      toast.error(t('portalPromos.catalogRequired'));
      return;
    }
    try {
      if (catalogModal.id) {
        await api.patch(`/api/admin/portal-promos/catalog/${catalogModal.id}`, catalogModal);
      } else {
        await api.post('/api/admin/portal-promos/catalog', catalogModal);
      }
      setCatalogModal(null);
      load();
      toast.success(t('portalPromos.itemSaved'));
    } catch {
      toast.error(t('portalPromos.saveFailed'));
    }
  }

  async function removeCatalogItem() {
    if (!deleteTarget) return;
    try {
      await api.delete(`/api/admin/portal-promos/catalog/${deleteTarget.id}`);
      setDeleteTarget(null);
      load();
      toast.success(t('portalPromos.itemDeleted'));
    } catch {
      toast.error(t('portalPromos.saveFailed'));
    }
  }

  async function uploadImage(file) {
    if (!file || file.size > 512 * 1024) {
      toast.error(t('portalPromos.imageTooBig'));
      return;
    }
    setUploading(true);
    try {
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      const { data } = await api.post('/api/admin/portal-promos/catalog/image', { dataUrl });
      setCatalogModal((m) => (m ? { ...m, imageKey: data.imageKey, imageUrl: data.imageUrl } : m));
      toast.success(t('portalPromos.imageUploaded'));
    } catch {
      toast.error(t('portalPromos.imageUploadFailed'));
    } finally {
      setUploading(false);
    }
  }

  const ctaOptions = [
    { value: 'whatsapp', label: t('portalPromos.ctaWhatsapp') },
    { value: 'tel', label: t('portalPromos.ctaTel') },
    { value: 'url', label: t('portalPromos.ctaUrl') },
  ];

  return (
    <AdminGuard>
      <AdminLayout title={t('portalPromos.title')} description={t('portalPromos.description')}>
        {loading ? (
          <p className="text-navy/50">{t('portalPromos.loading')}</p>
        ) : (
          <div className="grid gap-8 lg:grid-cols-2 lg:items-start">
            <div className="space-y-8">
              <Card className="p-5 space-y-4">
                <SectionBlock
                  eyebrow={t('portalPromos.settingsEyebrow')}
                  title={t('portalPromos.settings')}
                  lead={t('portalPromos.settingsLead')}
                >
                  <Input
                    type="number"
                    label={t('portalPromos.defaultPrice')}
                    value={settings?.defaultPriceXaf ?? 2000}
                    onChange={(e) => setSettings({ ...settings, defaultPriceXaf: Number(e.target.value) })}
                  />
                  <label className="flex items-center gap-2 text-sm text-navy/80">
                    <input
                      type="checkbox"
                      className="rounded border-gray-300"
                      checked={settings?.globalKillSwitch === true}
                      onChange={(e) => setSettings({ ...settings, globalKillSwitch: e.target.checked })}
                    />
                    {t('portalPromos.killSwitch')}
                  </label>
                  <Button onClick={saveSettings}>{t('portalPromos.saveSettings')}</Button>
                </SectionBlock>
              </Card>

              <Card className="p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-navy/45">{t('portalPromos.catalogEyebrow')}</p>
                    <h2 className="text-lg font-semibold text-navy">{t('portalPromos.catalog')}</h2>
                    <p className="text-sm text-navy/55 mt-0.5">{t('portalPromos.catalogLead')}</p>
                  </div>
                  <Button type="button" onClick={openNewItem} className="inline-flex items-center gap-1.5">
                    <Plus className="w-4 h-4" />
                    {t('portalPromos.addItem')}
                  </Button>
                </div>

                <AdminDataTable
                  columns={[
                    { key: 'order', label: '#', className: 'w-10' },
                    { key: 'thumb', label: t('portalPromos.colThumb'), className: 'w-14' },
                    { key: 'title', label: t('portalPromos.colTitle') },
                    { key: 'cta', label: t('portalPromos.colCta') },
                    { key: 'status', label: t('cols.status') },
                    { key: 'actions', label: t('cols.actions'), className: 'text-right' },
                  ]}
                  empty={
                    items.length === 0
                      ? { title: t('portalPromos.catalogEmpty'), description: t('portalPromos.catalogEmptyBody') }
                      : null
                  }
                >
                  {items.map((item) => (
                    <AdminTableRow key={item.id}>
                      <AdminTableCell className="text-navy/45 tabular-nums">{item.sortOrder}</AdminTableCell>
                      <AdminTableCell>
                        {promoImageSrc(item.imageUrl || item.imageKey) ? (
                          <img
                            src={promoImageSrc(item.imageUrl || item.imageKey)}
                            alt=""
                            className="w-10 h-10 rounded-lg object-cover bg-surface-muted"
                          />
                        ) : (
                          <span className="w-10 h-10 rounded-lg bg-brand/10 text-brand text-sm font-bold inline-flex items-center justify-center">
                            S
                          </span>
                        )}
                      </AdminTableCell>
                      <AdminTableCell>
                        <p className="font-medium text-navy">{item.title}</p>
                        {item.subtitle ? <p className="text-xs text-navy/50 line-clamp-1">{item.subtitle}</p> : null}
                      </AdminTableCell>
                      <AdminTableCell className="text-xs uppercase text-navy/55">{item.ctaType}</AdminTableCell>
                      <AdminTableCell>
                        <span
                          className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                            item.isActive !== false ? 'bg-signal/15 text-signal' : 'bg-gray-100 text-navy/45'
                          }`}
                        >
                          {item.isActive !== false ? t('portalPromos.statusActive') : t('portalPromos.statusOff')}
                        </span>
                      </AdminTableCell>
                      <AdminTableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <button
                            type="button"
                            className="p-2 rounded-lg hover:bg-surface-muted text-navy/55"
                            aria-label={t('portalPromos.editItem')}
                            onClick={() => openEditItem(item)}
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            className="p-2 rounded-lg hover:bg-red-50 text-red-600"
                            aria-label={t('portalPromos.deleteItem')}
                            onClick={() => setDeleteTarget(item)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </AdminTableCell>
                    </AdminTableRow>
                  ))}
                </AdminDataTable>
              </Card>
            </div>

            <div className="space-y-8">
              {analyticsSummary ? (
                <Card className="p-5 space-y-4">
                  <SectionBlock
                    eyebrow={t('portalPromos.analyticsEyebrow')}
                    title={t('portalPromos.analytics')}
                    lead={analytics ? t('portalPromos.analyticsSince', { since: analytics.since }) : null}
                  >
                    <div className="grid grid-cols-2 gap-3">
                      <StatCard title={t('portalPromos.analyticsImpressions')} value={analyticsSummary.impressions.toLocaleString()} />
                      <StatCard title={t('portalPromos.analyticsClicks')} value={analyticsSummary.clicks.toLocaleString()} />
                    </div>
                    <AdminDataTable
                      columns={[
                        { key: 'slot', label: t('portalPromos.analyticsSlot') },
                        { key: 'imp', label: t('portalPromos.analyticsImpressions') },
                        { key: 'clk', label: t('portalPromos.analyticsClicks') },
                      ]}
                    >
                      {(['spaihub', 'owner_carousel']).map((slot) => (
                        <AdminTableRow key={slot}>
                          <AdminTableCell className="font-medium">
                            {slot === 'spaihub' ? t('portalPromos.slotSpaihub') : t('portalPromos.slotOwner')}
                          </AdminTableCell>
                          <AdminTableCell>{analyticsSummary.slots[slot].IMPRESSION.toLocaleString()}</AdminTableCell>
                          <AdminTableCell>{analyticsSummary.slots[slot].CLICK.toLocaleString()}</AdminTableCell>
                        </AdminTableRow>
                      ))}
                    </AdminDataTable>
                  </SectionBlock>
                </Card>
              ) : null}

              <Card className="p-5 space-y-3">
                <div className="flex items-center gap-2">
                  <Megaphone className="w-5 h-5 text-brand" />
                  <h2 className="text-lg font-semibold text-navy">{t('portalPromos.subscriptions')}</h2>
                </div>
                <p className="text-sm text-navy/55">{t('portalPromos.subscriptionsLead')}</p>
                <AdminDataTable
                  columns={[
                    { key: 'loc', label: t('cols.location') },
                    { key: 'status', label: t('cols.status') },
                    { key: 'owner', label: t('cols.owner') },
                  ]}
                  empty={
                    subscriptions.length === 0
                      ? { title: t('portalPromos.subsEmpty'), description: t('portalPromos.subsEmptyBody') }
                      : null
                  }
                >
                  {subscriptions.map((s) => (
                    <AdminTableRow key={s.locationId}>
                      <AdminTableCell>{s.location?.name || '—'}</AdminTableCell>
                      <AdminTableCell>
                        <span className="text-xs font-medium">{s.status}</span>
                      </AdminTableCell>
                      <AdminTableCell className="text-xs">{s.location?.owner?.email}</AdminTableCell>
                    </AdminTableRow>
                  ))}
                </AdminDataTable>
              </Card>
            </div>
          </div>
        )}

        <Modal
          open={!!catalogModal}
          onClose={() => setCatalogModal(null)}
          title={catalogModal?.id ? t('portalPromos.editCatalogTitle') : t('portalPromos.addCatalogTitle')}
        >
          {catalogModal ? (
            <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
              {catalogModal.imageUrl || catalogModal.imageKey ? (
                <PromoOfferCard
                  variant="platform"
                  title={catalogModal.title || t('portalPromos.previewTitlePh')}
                  subtitle={catalogModal.subtitle}
                  imageUrl={catalogModal.imageUrl}
                  imageKey={catalogModal.imageKey}
                  metaLine={t('portalPromos.previewMeta')}
                />
              ) : null}
              <Input
                label={t('portalPromos.fieldTitle')}
                value={catalogModal.title}
                onChange={(e) => setCatalogModal({ ...catalogModal, title: e.target.value })}
              />
              <Input
                label={t('portalPromos.fieldSubtitle')}
                value={catalogModal.subtitle}
                onChange={(e) => setCatalogModal({ ...catalogModal, subtitle: e.target.value })}
              />
              <label className="block text-sm">
                <span className="label-field">{t('portalPromos.fieldCtaType')}</span>
                <select
                  className="select-field w-full mt-1"
                  value={catalogModal.ctaType}
                  onChange={(e) => setCatalogModal({ ...catalogModal, ctaType: e.target.value })}
                >
                  {ctaOptions.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </label>
              <Input
                label={t('portalPromos.fieldCtaValue')}
                value={catalogModal.ctaValue}
                onChange={(e) => setCatalogModal({ ...catalogModal, ctaValue: e.target.value })}
              />
              <Input
                label={t('portalPromos.fieldCtaMessage')}
                value={catalogModal.ctaMessage}
                onChange={(e) => setCatalogModal({ ...catalogModal, ctaMessage: e.target.value })}
              />
              <Input
                type="number"
                label={t('portalPromos.fieldSortOrder')}
                value={catalogModal.sortOrder}
                onChange={(e) => setCatalogModal({ ...catalogModal, sortOrder: Number(e.target.value) })}
              />
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={catalogModal.isActive !== false}
                  onChange={(e) => setCatalogModal({ ...catalogModal, isActive: e.target.checked })}
                />
                {t('portalPromos.fieldActive')}
              </label>
              <div>
                <span className="label-field">{t('portalPromos.fieldImage')}</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="mt-1 text-sm w-full"
                  disabled={uploading}
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) uploadImage(f);
                    e.target.value = '';
                  }}
                />
                <p className="text-xs text-navy/45 mt-1">{t('portalPromos.imageHint')}</p>
              </div>
              <motionModalActions
                onCancel={() => setCatalogModal(null)}
                onSave={saveCatalogItem}
                cancelLabel={t('portalPromos.cancel')}
                saveLabel={t('portalPromos.saveItem')}
              />
            </div>
          ) : null}
        </Modal>

        <Modal
          open={!!deleteTarget}
          onClose={() => setDeleteTarget(null)}
          title={t('portalPromos.deleteConfirmTitle')}
        >
          <p className="text-sm text-navy/60">{t('portalPromos.deleteConfirmBody', { title: deleteTarget?.title })}</p>
          <motionModalActions
            className="mt-4"
            onCancel={() => setDeleteTarget(null)}
            onSave={removeCatalogItem}
            cancelLabel={t('portalPromos.cancel')}
            saveLabel={t('portalPromos.confirmDelete')}
            danger
          />
        </Modal>
      </AdminLayout>
    </AdminGuard>
  );
}

function motionModalActions({ onCancel, onSave, cancelLabel, saveLabel, danger, className = '' }) {
  return (
    <div className={`flex flex-wrap gap-2 justify-end ${className}`}>
      <Button type="button" variant="ghost" onClick={onCancel}>
        {cancelLabel}
      </Button>
      <Button type="button" onClick={onSave} className={danger ? 'bg-red-600 hover:bg-red-700' : ''}>
        {saveLabel}
      </Button>
    </div>
  );
}