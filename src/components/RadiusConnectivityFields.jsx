import { useTranslation } from 'react-i18next';
import { LocaleLink } from './LocaleLink';

/**
 * Optional NAS IP / WireGuard fields for RADIUS-generic nodes.
 * @param {{ value: object, onChange: (patch: object) => void, idPrefix?: string }} props
 */
export default function RadiusConnectivityFields({ value, onChange, idPrefix = 'radius-net' }) {
  const { t } = useTranslation('owner');

  return (
    <div className="space-y-3 rounded-xl border border-gray-200 bg-surface-muted/40 p-3">
      <p className="text-sm font-medium text-navy">{t('routerTypes.radiusNetworkTitle')}</p>
      <p className="text-xs text-navy/60">{t('routerTypes.radiusNetworkHint')}</p>
      <p className="text-xs">
        <LocaleLink to="/help/setup-radius" className="text-brand font-medium hover:underline">
          {t('routerTypes.openFullGuide')}
        </LocaleLink>
      </p>
      <label className="block text-xs font-medium text-navy/70" htmlFor={`${idPrefix}-nas-ip`}>
        {t('routerTypes.nasPublicIp')}
      </label>
      <input
        id={`${idPrefix}-nas-ip`}
        type="text"
        inputMode="decimal"
        autoComplete="off"
        placeholder="203.0.113.10"
        value={value.radiusClientIp ?? ''}
        onChange={(e) => onChange({ radiusClientIp: e.target.value })}
        className="w-full px-3 py-2 border rounded-lg text-sm"
      />
      <label className="block text-xs font-medium text-navy/70" htmlFor={`${idPrefix}-wg-key`}>
        {t('routerTypes.wireguardPublicKey')}
      </label>
      <input
        id={`${idPrefix}-wg-key`}
        type="text"
        autoComplete="off"
        value={value.wireguardPublicKey ?? ''}
        onChange={(e) => onChange({ wireguardPublicKey: e.target.value })}
        className="w-full px-3 py-2 border rounded-lg text-sm font-mono text-xs"
      />
      <label className="block text-xs font-medium text-navy/70" htmlFor={`${idPrefix}-wg-ip`}>
        {t('routerTypes.wireguardTunnelIp')}
      </label>
      <input
        id={`${idPrefix}-wg-ip`}
        type="text"
        inputMode="decimal"
        autoComplete="off"
        placeholder="10.66.0.4"
        value={value.wireguardTunnelIp ?? ''}
        onChange={(e) => onChange({ wireguardTunnelIp: e.target.value })}
        className="w-full px-3 py-2 border rounded-lg text-sm"
      />
    </div>
  );
}