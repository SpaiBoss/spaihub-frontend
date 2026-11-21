import { Router } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import CapabilityCard from './CapabilityCard';

/**
 * Router brand picker for "Add Router". Rendered only when the platform has router-agnostic mode on
 * and more than one adapter is selectable. `options` comes from GET /api/owner/router-adapters.
 */
export default function RouterTypePicker({ options, value, onChange }) {
  const { t } = useTranslation('owner');
  const adapters = options?.adapters ?? [];
  const current = adapters.find((a) => a.id === value.adapterType) ?? adapters[0];
  const profileId = value.vendorProfile || current?.defaultProfile;
  const profile = current?.profiles.find((p) => p.id === profileId) ?? current?.profiles[0];

  function pickAdapter(adapter) {
    onChange({ adapterType: adapter.id, vendorProfile: adapter.defaultProfile });
  }

  return (
    <div className="space-y-3">
      <div>
        <p className="text-sm font-medium text-navy">{t('routerTypes.title')}</p>
        <p className="text-xs text-navy/50">{t('routerTypes.subtitle')}</p>
      </div>

      <div className="grid grid-cols-1 gap-2">
        {adapters.map((adapter) => (
          <label
            key={adapter.id}
            className={`flex items-center gap-2 p-3 rounded-xl border text-sm transition-colors ${
              adapter.available ? 'cursor-pointer' : 'opacity-50 cursor-not-allowed'
            } ${
              current?.id === adapter.id
                ? 'border-brand bg-brand/5 ring-1 ring-brand/20'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <input
              type="radio"
              name="adapterType"
              value={adapter.id}
              disabled={!adapter.available}
              checked={current?.id === adapter.id}
              onChange={() => pickAdapter(adapter)}
              className="text-brand"
            />
            <Router className="w-4 h-4" />
            <span className="font-medium text-navy">{adapter.displayName}</span>
            {!adapter.available && (
              <span className="ml-auto text-xs text-navy/50">{t('routerTypes.comingSoon')}</span>
            )}
          </label>
        ))}
      </div>

      {current && current.profiles.length > 1 && (
        <label className="block text-sm">
          <span className="font-medium text-navy">{t('routerTypes.profileLabel')}</span>
          <select
            value={profile?.id ?? ''}
            onChange={(e) => onChange({ adapterType: current.id, vendorProfile: e.target.value })}
            className="mt-1 w-full px-3 py-2 border rounded-lg bg-white"
          >
            {current.profiles.map((p) => (
              <option key={p.id} value={p.id}>
                {p.displayName} — {t(`routerTypes.tier.${p.tier}`)}
              </option>
            ))}
          </select>
        </label>
      )}

      {profile && <CapabilityCard card={profile.card} />}
    </div>
  );
}
