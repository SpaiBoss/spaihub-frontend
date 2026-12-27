import { Activity } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Card, StatusBadge } from './ui';
import { formatBytesCompact } from '../utils/formatBytes';
import {
  isRouterHealthFresh,
  pickHealthMetrics,
} from '../utils/routerHealthDisplay';

function metricCell(value, stale) {
  if (stale || value == null || value === '') {
    return <span className="text-navy/35">—</span>;
  }
  return <span className="font-medium text-navy tabular-nums">{value}</span>;
}

export default function RouterHealthDashboardCard({ routers }) {
  const { t } = useTranslation('owner');

  return (
    <Card>
      <div className="flex items-start gap-3 mb-5">
        <span className="shrink-0 rounded-lg bg-brand/10 p-2 text-brand" aria-hidden>
          <Activity className="w-5 h-5" />
        </span>
        <div>
          <h3 className="font-semibold text-navy">{t('home.routerHealthTitle')}</h3>
          <p className="text-xs text-navy/50 mt-1">{t('home.routerHealthHint')}</p>
        </div>
      </div>

      {routers.length === 0 ? (
        <p className="text-sm text-navy/50 text-center py-6">{t('home.noRouters')}</p>
      ) : (
        <>
          <div className="hidden md:block overflow-x-auto -mx-1 px-1">
            <table className="w-full text-sm min-w-[42rem]">
              <thead>
                <tr className="text-left text-navy/45 border-b border-gray-100 text-xs font-semibold uppercase tracking-wide">
                  <th className="pb-2 pr-3">{t('home.routerHealthColRouter')}</th>
                  <th className="pb-2 pr-3">{t('home.routerHealthColStatus')}</th>
                  <th className="pb-2 pr-3">{t('home.routerHealthColLastSeen')}</th>
                  <th className="pb-2 pr-3">{t('home.routerHealthColCpu')}</th>
                  <th className="pb-2 pr-3">{t('home.routerHealthColMem')}</th>
                  <th className="pb-2 pr-3">{t('home.routerHealthColUptime')}</th>
                  <th className="pb-2">{t('home.routerHealthColMetricsAt')}</th>
                </tr>
              </thead>
              <tbody>
                {routers.map((r) => {
                  const fresh = isRouterHealthFresh(r.healthAt);
                  const m = pickHealthMetrics(r.healthSnapshot);
                  const wan =
                    fresh && (m.wanRxBytes != null || m.wanTxBytes != null)
                      ? `${m.wanRxBytes != null ? formatBytesCompact(m.wanRxBytes) : '?'} ↓ / ${
                          m.wanTxBytes != null ? formatBytesCompact(m.wanTxBytes) : '?'
                        } ↑`
                      : null;

                  return (
                    <tr key={r.id} className="border-b border-gray-50 last:border-0">
                      <td className="py-3 pr-3">
                        <p className="font-medium text-navy">{r.name}</p>
                        <p className="text-xs text-navy/45 mt-0.5">{r.locationName}</p>
                        {wan ? (
                          <p className="text-[11px] text-navy/40 mt-1">{t('home.routerHealthWan', { wan })}</p>
                        ) : null}
                      </td>
                      <td className="py-3 pr-3">
                        <StatusBadge status={r.status} />
                      </td>
                      <td className="py-3 pr-3 text-navy/55 text-xs whitespace-nowrap">
                        {r.lastSeenAt ? new Date(r.lastSeenAt).toLocaleString() : t('home.neverSeen')}
                      </td>
                      <td className="py-3 pr-3 text-sm">
                        {metricCell(m.cpuLoad != null ? `${m.cpuLoad}%` : null, !fresh)}
                      </td>
                      <td className="py-3 pr-3 text-sm">
                        {metricCell(m.freeMemPct != null ? `${m.freeMemPct}%` : null, !fresh)}
                      </td>
                      <td className="py-3 pr-3 text-xs text-navy/70 font-mono">
                        {metricCell(m.uptime, !fresh)}
                      </td>
                      <td className="py-3 text-xs text-navy/50 whitespace-nowrap">
                        {fresh && r.healthAt
                          ? new Date(r.healthAt).toLocaleString()
                          : t('home.routerHealthStale')}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="md:hidden space-y-3">
            {routers.map((r) => {
              const fresh = isRouterHealthFresh(r.healthAt);
              const m = pickHealthMetrics(r.healthSnapshot);
              return (
                <div key={r.id} className="rounded-xl border border-gray-100 bg-surface-muted/40 p-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-medium text-navy">{r.name}</p>
                      <p className="text-xs text-navy/45">{r.locationName}</p>
                    </div>
                    <StatusBadge status={r.status} />
                  </div>
                  <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 text-xs">
                    <dt className="text-navy/45">{t('home.routerHealthColLastSeen')}</dt>
                    <dd className="text-navy/70 text-right">
                      {r.lastSeenAt ? new Date(r.lastSeenAt).toLocaleTimeString() : t('home.neverSeen')}
                    </dd>
                    <dt className="text-navy/45">{t('home.routerHealthColCpu')}</dt>
                    <dd className="text-right">{metricCell(m.cpuLoad != null ? `${m.cpuLoad}%` : null, !fresh)}</dd>
                    <dt className="text-navy/45">{t('home.routerHealthColMem')}</dt>
                    <dd className="text-right">
                      {metricCell(m.freeMemPct != null ? `${m.freeMemPct}%` : null, !fresh)}
                    </dd>
                    <dt className="text-navy/45">{t('home.routerHealthColUptime')}</dt>
                    <dd className="text-right font-mono text-[11px]">{metricCell(m.uptime, !fresh)}</dd>
                    <dt className="text-navy/45">{t('home.routerHealthColMetricsAt')}</dt>
                    <dd className="text-right text-navy/50">
                      {fresh && r.healthAt
                        ? new Date(r.healthAt).toLocaleTimeString()
                        : t('home.routerHealthStale')}
                    </dd>
                  </dl>
                </div>
              );
            })}
          </div>
        </>
      )}
    </Card>
  );
}