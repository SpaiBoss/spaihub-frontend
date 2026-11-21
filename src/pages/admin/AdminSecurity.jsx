import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import api from '../../services/api';
import { AdminGuard, AdminLayout } from './AdminLogin';
import TotpSettingsCard from '../../components/TotpSettingsCard';
import { Skeleton } from '../../components/ui';

export default function AdminSecurity() {
  const { t } = useTranslation('admin');
  const [me, setMe] = useState(null);

  useEffect(() => {
    api.get('/api/admin/me').then(({ data }) => setMe(data)).catch(() => setMe({ totpEnabled: false }));
  }, []);

  return (
    <AdminGuard>
      <AdminLayout title={t('nav.security')} description={t('securityHint')}>
        {!me ? (
          <Skeleton className="h-40 rounded-xl max-w-xl" />
        ) : (
          <TotpSettingsCard
            apiBase="/api/admin/security"
            totpEnabled={Boolean(me.totpEnabled)}
            onChanged={(enabled) => setMe((prev) => ({ ...prev, totpEnabled: enabled }))}
          />
        )}
      </AdminLayout>
    </AdminGuard>
  );
}
