import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Megaphone } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import api from '../../services/api';
import { isPortalPromosEnabled } from '../../utils/portalPromoFlags';
import { Button, Card } from '../ui';

export default function PortalPromosDashboardCard() {
  const { t } = useTranslation('owner');
  const promosOn = isPortalPromosEnabled();
  const [overview, setOverview] = useState(null);

  useEffect(() => {
    if (!promosOn) return;
    api
      .get('/api/owner/portal-promos/overview')
      .then(({ data }) => setOverview(data))
      .catch(() => setOverview({ error: true }));
  }, [promosOn]);

  if (!promosOn || !overview || overview.error) return null;

  const activeCount = (overview.locations || []).filter((loc) =>
    ['ACTIVE', 'COMP'].includes(loc.subscriptionStatus)
  ).length;

  const firstLocationId = overview.locations?.[0]?.id;

  return (
    <Card bodyClassName="p-4 sm:p-5">
      <div className="flex gap-3 items-start">
        <div className="rounded-lg bg-brand/10 p-2.5 shrink-0">
          <Megaphone className="w-5 h-5 text-brand" strokeWidth={1.75} />
        </div>
        <div className="flex-1 min-w-0">
          <h2 className="font-semibold text-navy">{t('home.portalPromosTitle')}</h2>
          <p className="text-sm text-navy/60 mt-1 leading-relaxed">{t('home.portalPromosBody')}</p>
          <p className="text-xs text-navy/45 mt-2">
            {t('home.portalPromosSpaiHubStrip')}
            {activeCount > 0
              ? ` · ${t('home.portalPromosActiveSites', { count: activeCount })}`
              : ` · ${t('home.portalPromosCarouselPrice', { price: overview.priceXaf?.toLocaleString() })}`}
          </p>
          <div className="mt-4">
            {firstLocationId ? (
              <Link to={`/dashboard/locations/${firstLocationId}/portal-promos`}>
                <Button type="button" size="sm" className="w-full sm:w-auto">
                  {t('home.portalPromosCta')}
                </Button>
              </Link>
            ) : (
              <Link to="/dashboard/locations">
                <Button type="button" size="sm" variant="secondary" className="w-full sm:w-auto">
                  {t('home.portalPromosAddLocation')}
                </Button>
              </Link>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}