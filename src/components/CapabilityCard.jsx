import { useTranslation } from 'react-i18next';

const VERIFICATION_STYLE = {
  'verified-docs': 'bg-signal/10 text-navy border-signal/30',
  reported: 'bg-amber-50 text-navy border-amber-200',
  unverified: 'bg-red-50 text-red-700 border-red-200',
  'lab-tested': 'bg-signal/20 text-navy border-signal/40',
};

const STATE_STYLE = {
  on: 'text-navy',
  soft: 'text-amber-700',
  approximate: 'text-amber-700',
  off: 'text-navy/40',
};

export function VerificationBadge({ verification, className = '' }) {
  const { t } = useTranslation('owner');
  const key = verification || 'unverified';
  return (
    <span
      className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wide border whitespace-nowrap ${
        VERIFICATION_STYLE[key] || VERIFICATION_STYLE.unverified
      } ${className}`}
    >
      {t(`routerTypes.verification.${key}`, { defaultValue: key })}
    </span>
  );
}

/**
 * What a router can enforce. Reads the capability card from the API and never looks at the brand.
 * `card` is `{ verification, unverified, rows: [{ key, state, verification, sellable, selling }], planned }`.
 */
export default function CapabilityCard({ card }) {
  const { t } = useTranslation('owner');
  if (!card) return null;

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-3 text-sm" data-testid="capability-card">
      <div className="flex items-center justify-between gap-2 mb-2">
        <p className="font-medium text-navy">{t('routerTypes.capabilitiesButton')}</p>
        <VerificationBadge verification={card.verification} />
      </div>

      {card.unverified && (
        <p className="text-xs text-red-700 bg-red-50 border border-red-100 rounded-lg px-2 py-1.5 mb-2">
          {t('routerTypes.unverifiedWarning')}
        </p>
      )}

      <ul className="divide-y divide-gray-100">
        {card.rows.map((row) => (
          <li key={row.key} className="flex items-center justify-between gap-3 py-1.5">
            <span className="text-navy/80">{t(`routerTypes.capability.${row.key}`, { defaultValue: row.key })}</span>
            <span className="flex items-center gap-2 shrink-0">
              <span className={`text-xs font-medium ${STATE_STYLE[row.state] || ''}`}>
                {t(`routerTypes.state.${row.state}`)}
              </span>
              {row.selling && row.state !== 'off' && !row.sellable && (
                <span className="text-[10px] font-semibold uppercase tracking-wide text-red-700">
                  {t('routerTypes.notSellable')}
                </span>
              )}
              {row.state !== 'off' && row.verification !== card.verification && (
                <VerificationBadge verification={row.verification} />
              )}
            </span>
          </li>
        ))}
      </ul>

      {card.planned?.length > 0 && (
        <p className="text-xs text-navy/50 mt-2">
          {t('routerTypes.planned')}:{' '}
          {card.planned.map((key) => t(`routerTypes.capability.${key}`, { defaultValue: key })).join(', ')}
        </p>
      )}
    </div>
  );
}
