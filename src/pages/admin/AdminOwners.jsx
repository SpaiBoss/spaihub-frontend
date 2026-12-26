import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import api from '../../services/api';
import { Pagination, StatusBadge, EmptyState, Skeleton, Button } from '../../components/ui';
import { AdminGuard, AdminLayout } from './AdminLogin';

export default function AdminOwners() {
  const { t } = useTranslation('admin');
  const { t: tc } = useTranslation('common');
  const [owners, setOwners] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, totalPages: 1 });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [feeEdit, setFeeEdit] = useState(null);
  const [feeDraft, setFeeDraft] = useState('');
  const [feeSaving, setFeeSaving] = useState(false);

  async function load(currentPage = page) {
    setLoading(true);
    setError(null);
    try {
      const { data } = await api.get(`/api/admin/owners?page=${currentPage}`);
      setOwners(data.owners);
      setPagination(data.pagination);
    } catch (err) {
      setError(err.response?.data?.error || t('owners.loadError'));
      setOwners([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(page); }, [page]);

  async function activateOwner(id) {
    try {
      await api.post(`/api/admin/owners/${id}/activate`);
      toast.success(t('owners.activated'));
      load(page);
    } catch (err) {
      toast.error(err.response?.data?.error || t('owners.activateFailed'));
    }
  }

  async function setVouchers(id, action) {
    try {
      await api.post(`/api/admin/owners/${id}/vouchers`, { action });
      toast.success(
        action === 'enable'
          ? t('owners.vouchersEnabled')
          : action === 'fine'
            ? t('owners.vouchersFined')
            : t('owners.vouchersSuspended')
      );
      load(page);
    } catch (err) {
      toast.error(err.response?.data?.error || t('owners.vouchersFailed'));
    }
  }

  function openFeeEdit(owner) {
    setFeeEdit(owner);
    setFeeDraft(
      owner.platformFeePercentOverride != null ? String(owner.platformFeePercentOverride) : ''
    );
  }

  async function savePlatformFee(nullOverride = false) {
    if (!feeEdit) return;
    let platformFeePercent = null;
    if (!nullOverride) {
      const n = Number(feeDraft);
      if (!Number.isInteger(n) || n < 5 || n > 30) {
        toast.error(t('owners.platformFeeInvalid'));
        return;
      }
      platformFeePercent = n;
    }
    setFeeSaving(true);
    try {
      await api.patch(`/api/admin/owners/${feeEdit.id}/platform-fee`, { platformFeePercent });
      toast.success(nullOverride ? t('owners.platformFeeReset') : t('owners.platformFeeSaved'));
      setFeeEdit(null);
      load(page);
    } catch (err) {
      toast.error(err.response?.data?.error || t('owners.platformFeeFailed'));
    } finally {
      setFeeSaving(false);
    }
  }

  async function toggleStatus(id, currentStatus) {
    const newStatus = currentStatus === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
    try {
      await api.patch(`/api/admin/owners/${id}/status`, { status: newStatus });
      toast.success(newStatus === 'ACTIVE' ? t('owners.activated') : t('owners.suspended'));
      load(page);
    } catch (err) {
      toast.error(err.response?.data?.error || t('owners.statusFailed'));
    }
  }

  return (
    <AdminGuard>
      <AdminLayout title={t('owners.title')} description={t('owners.descriptionWithFees')}>
        {error ? (
          <EmptyState
            title={t('owners.couldNotLoad')}
            description={error}
            action={<Button onClick={() => load(page)}>{tc('actions.retry')}</Button>}
          />
        ) : (
        <div className="table-shell overflow-x-auto">
          <table>
            <thead>
              <tr>
                <th>{t('cols.name')}</th>
                <th>{t('cols.email')}</th>
                <th>{t('cols.status')}</th>
                <th>{t('cols.locations')}</th>
                <th>{t('cols.transactions')}</th>
                <th>{t('cols.revenue')}</th>
                <th>{t('cols.wallet')}</th>
                <th>{t('cols.platformFee')}</th>
                <th>{t('cols.joined')}</th>
                <th>{t('owners.vouchersOn')}</th>
                <th className="sticky-actions">{t('cols.actions')}</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i}>
                    <td colSpan={11}><Skeleton className="h-10 my-1" /></td>
                  </tr>
                ))
              ) : owners.length === 0 ? (
                <tr>
                  <td colSpan={11}>
                    <EmptyState title={t('owners.emptyTitle')} description={t('owners.emptyBody')} />
                  </td>
                </tr>
              ) : (
                owners.map((o) => (
                  <tr key={o.id}>
                    <td>{o.name}</td>
                    <td>{o.email}</td>
                    <td><StatusBadge status={o.status} /></td>
                    <td>{o.locationCount}</td>
                    <td>{o.totalTransactions}</td>
                    <td>{o.totalRevenue.toLocaleString()} XAF</td>
                    <td>{o.walletBalance.toLocaleString()} XAF</td>
                    <td className="text-xs whitespace-nowrap">
                      {o.platformFeePercent}%
                      {o.platformFeePercentOverride == null && (
                        <span className="text-navy/45 ml-1">{t('owners.feeDefault')}</span>
                      )}
                      <button
                        type="button"
                        className="block mt-1 text-brand font-medium hover:underline"
                        onClick={() => openFeeEdit(o)}
                      >
                        {t('owners.editPlatformFee')}
                      </button>
                    </td>
                    <td>{new Date(o.createdAt).toLocaleDateString()}</td>
                    <td className="text-xs">
                      {o.vouchersEnabled
                        ? t('owners.vouchersOn')
                        : o.voucherAccessRequestedAt
                          ? t('owners.vouchersRequested')
                          : '—'}
                    </td>
                    <td className="sticky-actions">
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          className="admin-action-success"
                          onClick={() => openFeeEdit(o)}
                          title={t('owners.platformFeeHint')}
                        >
                          {t('owners.feeAction', { pct: o.platformFeePercent ?? 10 })}
                        </button>
                        {o.status === 'PENDING' && (
                          <button
                            type="button"
                            onClick={() => activateOwner(o.id)}
                            className="admin-action-success"
                          >
                            {t('actions.activate')}
                          </button>
                        )}
                        {o.status !== 'PENDING' && (
                          <button
                            type="button"
                            onClick={() => toggleStatus(o.id, o.status)}
                            className={o.status === 'ACTIVE' ? 'admin-action-danger' : 'admin-action-success'}
                          >
                            {o.status === 'ACTIVE' ? t('actions.suspend') : t('actions.activate')}
                          </button>
                        )}
                        {!o.vouchersEnabled && (
                          <button type="button" className="admin-action-success" onClick={() => setVouchers(o.id, 'enable')}>
                            {t('owners.enableVouchers')}
                          </button>
                        )}
                        {o.vouchersEnabled && (
                          <button type="button" className="admin-action-danger" onClick={() => setVouchers(o.id, 'suspend')}>
                            {t('owners.suspendVouchers')}
                          </button>
                        )}
                        <button type="button" className="admin-action-danger" onClick={() => setVouchers(o.id, 'fine')}>
                          {t('owners.fineVouchers')}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        )}

        <Pagination
          className="mt-4"
          page={pagination.page}
          totalPages={pagination.totalPages}
          total={pagination.total}
          limit={pagination.limit}
          onPageChange={setPage}
        />

        {feeEdit && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-navy/40 p-4"
            role="dialog"
            aria-modal="true"
          >
            <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-lg border border-navy/10">
              <h2 className="text-lg font-semibold text-navy">
                {t('owners.platformFeeTitle', { name: feeEdit.name })}
              </h2>
              <p className="mt-2 text-sm text-navy/60">{t('owners.platformFeeHint')}</p>
              <p className="mt-3 text-sm text-navy/70">
                {t('cols.platformFee')}: <strong>{feeEdit.platformFeePercent}%</strong>
              </p>
              <label className="block mt-4 text-sm font-medium text-navy">
                {t('cols.platformFee')} (%)
                <input
                  type="number"
                  min={5}
                  max={30}
                  step={1}
                  className="mt-1 w-full rounded border border-navy/20 px-3 py-2 font-mono"
                  value={feeDraft}
                  onChange={(e) => setFeeDraft(e.target.value)}
                  placeholder="10"
                />
              </label>
              <div className="mt-6 flex flex-wrap gap-2 justify-end">
                <Button type="button" variant="secondary" onClick={() => setFeeEdit(null)} disabled={feeSaving}>
                  {tc('actions.cancel')}
                </Button>
                <Button type="button" variant="secondary" onClick={() => savePlatformFee(true)} disabled={feeSaving}>
                  {t('owners.resetFee')}
                </Button>
                <Button type="button" onClick={() => savePlatformFee(false)} disabled={feeSaving}>
                  {t('owners.saveFee')}
                </Button>
              </div>
            </div>
          </div>
        )}
      </AdminLayout>
    </AdminGuard>
  );
}
