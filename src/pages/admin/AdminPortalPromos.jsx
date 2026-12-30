import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import api from '../../services/api';
import { AdminGuard, AdminLayout } from './AdminLogin';
import { Button, Card, Input } from '../../components/ui';

export default function AdminPortalPromos() {
  const { t } = useTranslation('admin');
  const [settings, setSettings] = useState(null);
  const [items, setItems] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [draft, setDraft] = useState({
    title: '',
    subtitle: '',
    ctaType: 'whatsapp',
    ctaValue: '',
    ctaMessage: '',
    sortOrder: 0,
  });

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

  async function saveSettings() {
    try {
      const { data } = await api.patch('/api/admin/portal-promos/settings', settings);
      setSettings(data);
      toast.success(t('portalPromos.settingsSaved'));
    } catch {
      toast.error(t('portalPromos.saveFailed'));
    }
  }

  async function addCatalogItem() {
    try {
      await api.post('/api/admin/portal-promos/catalog', draft);
      setDraft({ title: '', subtitle: '', ctaType: 'whatsapp', ctaValue: '', ctaMessage: '', sortOrder: 0 });
      load();
      toast.success(t('portalPromos.itemSaved'));
    } catch {
      toast.error(t('portalPromos.saveFailed'));
    }
  }

  return (
    <AdminGuard>
      <AdminLayout title={t('portalPromos.title')} description={t('portalPromos.description')}>
        {loading ? (
          <p className="text-navy/50">{t('portalPromos.loading')}</p>
        ) : (
          <div className="space-y-8">
            <Card className="p-5 space-y-3 max-w-md">
              <h2 className="font-semibold text-navy">{t('portalPromos.settings')}</h2>
              <Input
                type="number"
                label={t('portalPromos.defaultPrice')}
                value={settings?.defaultPriceXaf ?? 2000}
                onChange={(e) => setSettings({ ...settings, defaultPriceXaf: Number(e.target.value) })}
              />
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={settings?.globalKillSwitch === true}
                  onChange={(e) => setSettings({ ...settings, globalKillSwitch: e.target.checked })}
                />
                {t('portalPromos.killSwitch')}
              </label>
              <Button onClick={saveSettings}>{t('portalPromos.saveSettings')}</Button>
            </Card>

            <Card className="p-5 space-y-3">
              <h2 className="font-semibold text-navy">{t('portalPromos.catalog')}</h2>
              <ul className="text-sm space-y-2">
                {items.map((item) => (
                  <li key={item.id} className="border-b border-gray-100 pb-2">
                    {item.title} — {item.isActive ? 'active' : 'off'}
                  </li>
                ))}
              </ul>
              <div className="grid gap-2 max-w-md">
                <Input label="Title" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
                <Input label="Subtitle" value={draft.subtitle} onChange={(e) => setDraft({ ...draft, subtitle: e.target.value })} />
                <Input label="CTA value" value={draft.ctaValue} onChange={(e) => setDraft({ ...draft, ctaValue: e.target.value })} />
                <Button onClick={addCatalogItem}>{t('portalPromos.addItem')}</Button>
              </div>
            </Card>

            <Card className="p-5">
              <h2 className="font-semibold text-navy mb-3">{t('portalPromos.subscriptions')}</h2>
              <div className="overflow-x-auto text-sm">
                <table className="w-full">
                  <thead>
                    <tr className="text-left text-navy/50 border-b">
                      <th className="py-2">Location</th>
                      <th>Status</th>
                      <th>Owner</th>
                    </tr>
                  </thead>
                  <tbody>
                    {subscriptions.map((s) => (
                      <tr key={s.locationId} className="border-b border-gray-50">
                        <td className="py-2">{s.location?.name}</td>
                        <td>{s.status}</td>
                        <td>{s.location?.owner?.email}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>

            {analytics ? (
              <Card className="p-5 text-sm text-navy/60">
                <h2 className="font-semibold text-navy mb-2">{t('portalPromos.analytics')}</h2>
                <p>{t('portalPromos.analyticsSince', { since: analytics.since })}</p>
                <pre className="mt-2 text-xs overflow-auto">{JSON.stringify(analytics.aggregates, null, 2)}</pre>
              </Card>
            ) : null}
          </div>
        )}
      </AdminLayout>
    </AdminGuard>
  );
}