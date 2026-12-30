import { Link } from 'react-router-dom';

const STATES = [
  { path: 'pre-pay-pay', label: 'Pre-pay — Pay tab' },
  { path: 'pre-pay-voucher', label: 'Pre-pay — Voucher tab' },
  { path: 'payment-waiting', label: 'Payment waiting (MoMo)' },
  { path: 'access-ready-internet', label: 'Access ready — internet only' },
  { path: 'access-ready-media-only', label: 'Access ready — media only' },
  { path: 'access-ready-combo', label: 'Access ready — internet + media' },
];

export default function PortalPreviewHub() {
  return (
    <div className="min-h-screen bg-surface-muted px-4 py-10 sm:py-14">
      <div className="max-w-lg mx-auto">
        <p className="mkt-eyebrow text-brand">Dev preview</p>
        <h1 className="text-2xl font-semibold text-navy mt-2 tracking-tight">Portal promos — UI preview</h1>
        <p className="text-sm text-navy/55 mt-2 leading-relaxed">
          Staging / local only. Check promo placement and touch targets before enabling{' '}
          <code className="text-xs bg-white px-1 py-0.5 rounded border border-gray-200">VITE_PORTAL_PROMOS_ENABLED</code>.
        </p>
        <ul className="mt-8 space-y-2.5">
          {STATES.map((s) => (
            <li key={s.path}>
              <Link
                to={`/dev/portal-preview/${s.path}`}
                className="block rounded-xl border border-gray-200 bg-white px-4 py-3.5 text-sm font-medium text-navy hover:border-brand/35 hover:shadow-sm transition-all min-h-[44px] flex items-center"
              >
                {s.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}