import { Link } from 'react-router-dom';

/**
 * Dashboard / admin sub-page chrome.
 */
export default function PageHeader({ backTo, backLabel, title, description, actions, className = '' }) {
  return (
    <header className={`flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between ${className}`}>
      <div className="min-w-0">
        {backTo ? (
          <Link to={backTo} className="text-sm font-medium text-brand hover:underline inline-block mb-2">
            {backLabel || '← Back'}
          </Link>
        ) : null}
        <h1 className="text-xl sm:text-2xl font-semibold text-navy tracking-tight">{title}</h1>
        {description ? <p className="text-sm text-navy/55 mt-1 leading-relaxed max-w-2xl">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-2 shrink-0">{actions}</div> : null}
    </header>
  );
}