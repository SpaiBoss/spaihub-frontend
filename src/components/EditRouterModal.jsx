import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import api from '../services/api';
import RadiusConnectivityFields from './RadiusConnectivityFields';
import { Button, Modal } from './ui';

function emptyConnectivity() {
  return { radiusClientIp: '', wireguardPublicKey: '', wireguardTunnelIp: '' };
}

export default function EditRouterModal({ open, onClose, router, locationId, onSaved }) {
  const { t } = useTranslation('owner');
  const [name, setName] = useState('');
  const [radiusNet, setRadiusNet] = useState(emptyConnectivity);
  const [saving, setSaving] = useState(false);

  const isRadius = router?.adapterType === 'radius-generic';

  useEffect(() => {
    if (!router) return;
    setName(router.name || '');
    setRadiusNet({
      radiusClientIp: router.radiusClientIp || '',
      wireguardPublicKey: router.wireguardPublicKey || '',
      wireguardTunnelIp: router.wireguardTunnelIp || '',
    });
  }, [router]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!router || !locationId) return;
    setSaving(true);
    try {
      const body = { name: name.trim() };
      if (isRadius) {
        for (const key of ['radiusClientIp', 'wireguardPublicKey', 'wireguardTunnelIp']) {
          const raw = radiusNet[key];
          body[key] = raw?.trim() ? raw.trim() : null;
        }
      }
      await api.patch(`/api/owner/locations/${locationId}/routers/${router.id}`, body);
      toast.success(t('toast.routerUpdated'));
      onSaved?.();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.error || t('toast.routerUpdateFailed'));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title={t('locations.editRouterTitle')}>
      {!router ? null : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-navy/70 mb-1" htmlFor="edit-router-name">
              {t('locations.routerName')}
            </label>
            <input
              id="edit-router-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full px-3 py-2 border rounded-lg"
            />
          </div>
          {isRadius && (
            <RadiusConnectivityFields
              idPrefix="edit-router"
              value={radiusNet}
              onChange={(patch) => setRadiusNet((prev) => ({ ...prev, ...patch }))}
            />
          )}
          <Button type="submit" className="w-full" disabled={saving}>
            {t('locations.saveChanges')}
          </Button>
        </form>
      )}
    </Modal>
  );
}