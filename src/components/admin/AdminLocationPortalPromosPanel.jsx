import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import api from '../../services/api';
import { Button, Card, Modal } from '../ui';
import { isAccessClassesEnabled } from '../../utils/portalPromoFlags';

export default function AdminLocationPortalPromosPanel({ locationId }) {
  const { t } = useTranslation('admin');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [apiMissing, setApiMissing] = useState(false);
  const [showCompConfirm, setShowCompConfirm] = useState(false);
  const [engineering, setEngineering] = useState({
    status: 'PENDING',
    enabledAccessClasses: [],
    mediaEndpointUrl: '',
    mediaDisplayName: '',
    compoundFtaEnabled: false,
    technicianNotes: '',
  });
  const [saving, setSaving] = useState(false);

  function load() {
    setLoading(true);
    setApiMissing(false);
    api
      .get(`/api/admin/managed-locations/${locationId}/portal-promos`)
      .then(({ data: d }) => {
        setData(d);
        if (d.accessEngineering) {
          setEngineering({
            status: d.accessEngineering.status || 'PENDING',
            enabledAccessClasses: d.accessEngineering.enabledAccessClasses || [],
            mediaEndpointUrl: d.accessEngineering.mediaEndpointUrl || '',
            mediaDisplayName: d.accessEngineering.mediaDisplayName || '',
            compoundFtaEnabled: d.accessEngineering.compoundFtaEnabled === true,
            technicianNotes: d.accessEngineering.technicianNotes || '',
          });
        }
      })
      .catch((err) => {
        if (err.response?.status === 404) setApiMissing(true);
        else toast.error(err.response?.data?.error || t('portalPromos.loadFailed'));
      })
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    if (locationId) load();
  }, [locationId]);

  async function compSubscription() {
    setSaving(true);
    try {
      await api.patch(`/api/admin/managed-locations/${locationId}/portal-promos`, {
        subscription: { status: 'COMP', billingMode: 'COMP' },
      });
      toast.success(t('locations.portalPromosComped'));
      setShowCompConfirm(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.error || t('portalPromos.saveFailed'));
    } finally {
      setSaving(false);
    }
  }

  async function saveEngineering() {
    setSaving(true);
    try {
      await api.patch(`/api/admin/managed-locations/${locationId}/access-engineering`, engineering);
      toast.success(t('locations.accessEngineeringSaved'));
      load();
    } catch (err) {
      toast.error(err.response?.data?.error || t('portalPromos.saveFailed'));
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <p className="text-sm text-navy/45">{t('portalPromos.loading')}</p>;
  }

  if (apiMissing) {
    return (
      <p className="text-sm text-amber-800 bg-amber-50 border border-amber-100 rounded-lg px-3 py-2">
        {t('locations.portalPromosApiMissing')}
      </p>
    );
  }

  if (!data) return null;

  const sub = data.subscription;

  return (
    <div className="space-y-4">
      <Card className="p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-navy/50">
            {t('locations.portalPromosSection')}
          </p>
          <Link to="/admin/portal-promos" className="text-xs font-medium text-brand hover:underline">
            {t('locations.portalPromosOpenAdmin')} →
          </Link>
        </div>
        <div className="text-sm space-y-1.5">
          <p>
            <span className="text-navy/50">{t('locations.portalPromosStatus')}: </span>
            <span className="font-medium text-navy">{sub?.status || 'CANCELLED'}</span>
          </p>
          <p className="text-navy/55">
            {t('locations.portalPromosPrice', { price: (data.priceXaf ?? 2000).toLocaleString() })}
          </p>
          {sub?.nextRenewalAt ? (
            <p className="text-xs text-navy/45">
              {t('locations.portalPromosRenewal', {
                date: new Date(sub.nextRenewalAt).toLocaleDateString(),
              })}
            </p>
          ) : null}
        </div>
        <Button type="button" variant="danger" size="sm" disabled={saving} onClick={() => setShowCompConfirm(true)}>
          {t('locations.portalPromosComp')}
        </Button>
      </Card>

      <Modal open={showCompConfirm} onClose={() => !saving && setShowCompConfirm(false)} title={t('locations.portalPromosCompConfirmTitle')}>
        <p className="text-sm text-navy/65 leading-relaxed">{t('locations.portalPromosCompConfirmBody')}</p>
        <div className="flex gap-2 mt-5">
          <Button variant="secondary" className="flex-1" disabled={saving} onClick={() => setShowCompConfirm(false)}>
            {t('portalPromos.cancel')}
          </Button>
          <Button className="flex-1 bg-red-600 hover:bg-red-700" disabled={saving} onClick={compSubscription}>
            {t('locations.portalPromosCompConfirmYes')}
          </Button>
        </div>
      </Modal>

      {isAccessClassesEnabled() && (
        <Card className="p-4 sm:p-5 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-navy/50">
            {t('locations.accessEngineeringSection')}
          </p>
          <select
            className="select-field w-full text-sm"
            value={engineering.status}
            onChange={(e) => setEngineering({ ...engineering, status: e.target.value })}
          >
            <option value="PENDING">PENDING</option>
            <option value="ACTIVE">ACTIVE</option>
          </select>
          <input
            className="input-field w-full text-sm"
            placeholder={t('locations.mediaEndpointPh')}
            value={engineering.mediaEndpointUrl}
            onChange={(e) => setEngineering({ ...engineering, mediaEndpointUrl: e.target.value })}
          />
          <input
            className="input-field w-full text-sm"
            placeholder={t('locations.mediaDisplayNamePh')}
            value={engineering.mediaDisplayName}
            onChange={(e) => setEngineering({ ...engineering, mediaDisplayName: e.target.value })}
          />
          <label className="flex items-center gap-2 text-xs">
            <input
              type="checkbox"
              checked={engineering.compoundFtaEnabled}
              onChange={(e) => setEngineering({ ...engineering, compoundFtaEnabled: e.target.checked })}
            />
            {t('locations.compoundFta')}
          </label>
          <Button type="button" className="w-full sm:w-auto" disabled={saving} onClick={saveEngineering}>
            {t('locations.saveAccessEngineering')}
          </Button>
        </Card>
      )}
    </div>
  );
}