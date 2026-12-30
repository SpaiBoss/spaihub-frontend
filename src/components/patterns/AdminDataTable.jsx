import { EmptyState } from '../ui';

/**
 * Admin table shell: horizontal scroll + zebra + optional empty state.
 */
export default function AdminDataTable({
  columns,
  children,
  empty,
  loading,
  loadingLabel = 'Loading…',
  className = '',
}) {
  if (loading) {
    return <p className="text-sm text-navy/50 py-6">{loadingLabel}</p>;
  }

  if (empty) {
    return (
      <EmptyState
        title={empty.title}
        description={empty.description}
        action={empty.action}
      />
    );
  }

  return (
    <div className={`overflow-x-auto -mx-1 px-1 ${className}`}>
      <table className="w-full text-sm min-w-[32rem]">
        <thead>
          <tr className="text-left text-navy/50 border-b border-gray-200">
            {columns.map((col) => (
              <th key={col.key || col.label} className={`py-2.5 pr-3 font-medium ${col.className || ''}`}>
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50">{children}</tbody>
      </table>
    </div>
  );
}

export function AdminTableRow({ children, className = '' }) {
  return <tr className={`hover:bg-surface-muted/50 ${className}`}>{children}</tr>;
}

export function AdminTableCell({ children, className = '' }) {
  return <td className={`py-2.5 pr-3 align-middle text-navy/80 ${className}`}>{children}</td>;
}