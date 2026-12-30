import { Link } from 'react-router-dom';

const STATES = [
  { path: 'pre-pay-pay', label: 'Pre-pay — Pay tab' },
  { path: 'pre-pay-voucher', label: 'Pre-pay — Voucher tab' },
  { path: 'payment-waiting', label: 'Payment waiting (MoMo)' },
  { path: 'access-ready-internet', label: 'Access ready — internet only' },
  { path: 'access-ready-media-only', label: 'Access ready — media only (Phase 3)' },
  { path: 'access-ready-combo', label: 'Access ready — internet + media (Phase 3)' },
];

export default function PortalPreviewHub() {
  return (
    <div className="min-h-screen bg-surface-muted p-6 max-w-lg mx-auto">
      <h1 className="text-xl font-semibold text-navy">Portal promos — UI preview</h1>
      <p className="text-sm text-navy/60 mt-2">
        Dev/staging only. Review ad placement before enabling live portal flags.
      </p>
      <ul className="mt-6 space-y-2">
        {STATES.map((s) => (
          <li key={s.path}>
            <Link
              to={`/dev/portal-preview/${s.path}`}
              className="block rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-brand hover:border-brand/40"
            >
              {s.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}