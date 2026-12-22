import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { Button, Card } from '../ui';

export default function AdminOwnerAppPanel() {
  const { t } = useTranslation('admin');
  const [releases, setReleases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [versionLabel, setVersionLabel] = useState('');
  const [r2ObjectKey, setR2ObjectKey] = useState('');
  const [releaseNotes, setReleaseNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    api
      .get('/api/admin/owner-app/releases')
      .then((res) => setReleases(res.data?.releases || []))
      .catch(() => toast.error(t('ownerApp.loadError')))
      .finally(() => setLoading(false));
  }, [t]);

  useEffect(() => {
    load();
  }, [load]);

  async function publish(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/api/admin/owner-app/releases', {
        versionLabel: versionLabel.trim(),
        r2ObjectKey: r2ObjectKey.trim(),
        releaseNotes: releaseNotes.trim() || undefined,
        setActive: true,
      });
      toast.success(t('ownerApp.published'));
      setVersionLabel('');
      setR2ObjectKey('');
      setReleaseNotes('');
      load();
    } catch (err) {
      toast.error(err.response?.data?.error || t('ownerApp.publishError'));
    } finally {
      setSaving(false);
    }
  }

  async function activate(id) {
    try {
      await api.patch(`/api/admin/owner-app/releases/${id}/activate`);
      toast.success(t('ownerApp.activated'));
      load();
    } catch (err) {
      toast.error(err.response?.data?.error || t('ownerApp.activateError'));
    }
  }

  const active = releases.find((r) => r.isActive);

  return (
    <Card className="overflow-hidden">
      <div className="mb-4">
        <h3 className="font-semibold text-navy">{t('ownerApp.title')}</h3>
        <p className="text-xs text-navy/50 mt-1">{t('ownerApp.subtitle')}</p>
      </div>

      {active && (
        <p className="text-sm text-navy mb-4">
          {t('ownerApp.active', {
            version: active.versionLabel,
            count: active.downloadCount.toLocaleString(),
            key: active.r2ObjectKey,
          })}
        </p>
      )}

      <form onSubmit={publish} className="grid gap-3 sm:grid-cols-2 mb-6">
        <label className="block text-sm">
          <span className="text-navy/60">{t('ownerApp.versionLabel')}</span>
          <input
            className="input-field mt-1 w-full"
            value={versionLabel}
            onChange={(e) => setVersionLabel(e.target.value)}
            placeholder="1.0.0"
            required
          />
        </label>
        <label className="block text-sm sm:col-span-2">
          <span className="text-navy/60">{t('ownerApp.r2Key')}</span>
          <input
            className="input-field mt-1 w-full font-mono text-xs"
            value={r2ObjectKey}
            onChange={(e) => setR2ObjectKey(e.target.value)}
            placeholder="owner-app/spaihub-owner-1.0.0.apk"
            required
          />
        </label>
        <label className="block text-sm sm:col-span-2">
          <span className="text-navy/60">{t('ownerApp.notes')}</span>
          <textarea
            className="input-field mt-1 w-full"
            rows={2}
            value={releaseNotes}
            onChange={(e) => setReleaseNotes(e.target.value)}
          />
        </label>
        <div>
          <Button type="submit" disabled={saving}>
            {saving ? t('ownerApp.publishing') : t('ownerApp.publishActivate')}
          </Button>
        </div>
      </form>

      {loading ? (
        <p className="text-sm text-navy/50">{t('ownerApp.loading')}</p>
      ) : (
        <ul className="text-sm space-y-2">
          {releases.map((row) => (
            <li
              key={row.id}
              className="flex flex-wrap items-center gap-2 justify-between border-t border-navy/10 pt-2"
            >
              <span>
                <strong>{row.versionLabel}</strong>
                {row.isActive ? ` · ${t('ownerApp.live')}` : ''}
                <span className="text-navy/50 ml-2 tabular-nums">
                  {row.downloadCount.toLocaleString()} ↓
                </span>
              </span>
              {!row.isActive && (
                <Button type="button" variant="secondary" onClick={() => activate(row.id)}>
                  {t('ownerApp.setActive')}
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}