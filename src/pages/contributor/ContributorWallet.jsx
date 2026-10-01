import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { Loader } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import api from '../../services/api';
import { Modal, Pagination, StatusBadge, Button, Input, Skeleton, EmptyState } from '../../components/ui';
import { detectCameroonOperator, paymentMethodForOperator } from '../../utils/phone';
import { useContributorAuth } from '../../context/ContributorAuthContext';
import { Link } from 'react-router-dom';
import { totpRequestBody, totpToastMessage } from '../../utils/totp';

export default function ContributorWallet() {
  const { t } = useTranslation('contributor');
  const { t: tc } = useTranslation('common');
  const { contributor } = useContributorAuth();
  const totpEnabled = Boolean(contributor?.totpEnabled);
  const [wallet, setWallet] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, totalPages: 1 });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showWithdraw, setShowWithdraw] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    amountXaf: '',
    phoneNumber: contributor?.momoPhone || '',
    method: 'MTN_MOMO',
    totpCode: '',
  });
  const idempotencyKeyRef = useRef(null);

  async function loadWallet(currentPage = page) {
    try {
      setError(null);
      const { data } = await api.get(`/api/contributor/wallet?page=${currentPage}`);
      setWallet(data);
      setPagination(data.pagination);
    } catch (err) {
      setWallet(null);
      setError(err.response?.data?.error || t('wallet.failedLoad'));
    }
  }

  useEffect(() => {
    setLoading(true);
    loadWallet(page).finally(() => setLoading(false));
  }, [page]);

  function openWithdrawModal() {
    idempotencyKeyRef.current = crypto.randomUUID();
    setForm((f) => ({
      ...f,
      phoneNumber: f.phoneNumber || contributor?.momoPhone || '',
    }));
    setShowWithdraw(true);
  }

  async function handleWithdraw(e) {
    e.preventDefault();
    if (submitting) return;
    if (!idempotencyKeyRef.current) idempotencyKeyRef.current = crypto.randomUUID();
    setSubmitting(true);
    try {
      const { data } = await api.post(
        '/api/contributor/wallet/withdraw',
        {
          amountXaf: Number(form.amountXaf),
          phoneNumber: form.phoneNumber,
          method: form.method,
          totpCode: form.totpCode || undefined,
          ...totpRequestBody(form.totpCode),
        },
        { headers: { 'Idempotency-Key': idempotencyKeyRef.current } }
      );
      toast.success(data.pendingAdminRetry ? data.message : t('wallet.sent'));
      setShowWithdraw(false);
      setForm({ amountXaf: '', phoneNumber: form.phoneNumber, method: 'MTN_MOMO', totpCode: '' });
      idempotencyKeyRef.current = null;
      loadWallet(page);
    } catch (err) {
      const data = err.response?.data;
      if (data?.pendingAdminRetry) {
        toast.success(data.message || t('wallet.queued'));
        setShowWithdraw(false);
        loadWallet(page);
        return;
      }
      toast.error(totpToastMessage(err, tc) || data?.error || t('wallet.failed'));
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <Skeleton className="h-48 rounded-xl" />;
  if (error || !wallet) {
    return (
      <EmptyState
        title={t('wallet.loadError')}
        description={error || tc('errors.generic')}
        action={<Button onClick={() => loadWallet(page)}>{tc('actions.retry')}</Button>}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-gray-100 p-8 shadow-sm text-center">
        <p className="text-gray-500 text-sm">{t('wallet.balance')}</p>
        <p className="text-4xl font-bold text-navy mt-2">{wallet.walletBalance.toLocaleString()} XAF</p>
        <Button onClick={openWithdrawModal} className="mt-4">
          {t('wallet.withdraw')}
        </Button>
        {!totpEnabled && (
          <p className="mt-3 text-sm text-amber-800 bg-amber-50 border border-amber-100 rounded-lg px-3 py-2">
            {tc('totp.required')}{' '}
            <Link to="/contributor/settings" className="font-medium text-brand hover:underline">
              {tc('totp.openSettings')}
            </Link>
          </p>
        )}
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-x-auto">
        <h3 className="p-4 font-semibold border-b">{t('wallet.history')}</h3>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-gray-500 border-b bg-gray-50">
              <th className="p-3">{t('wallet.date')}</th>
              <th className="p-3">{t('wallet.amount')}</th>
              <th className="p-3">{t('wallet.phone')}</th>
              <th className="p-3">{t('links.status')}</th>
            </tr>
          </thead>
          <tbody>
            {wallet.withdrawals.length === 0 ? (
              <tr>
                <td colSpan={4} className="p-8 text-center text-gray-400">
                  {t('wallet.empty')}
                </td>
              </tr>
            ) : (
              wallet.withdrawals.map((w) => (
                <tr key={w.id} className="border-b border-gray-50">
                  <td className="p-3">{new Date(w.createdAt).toLocaleString()}</td>
                  <td className="p-3">{w.amountXaf.toLocaleString()} XAF</td>
                  <td className="p-3">{w.phoneNumber}</td>
                  <td className="p-3">
                    <StatusBadge status={w.status} />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        <Pagination
          className="p-4 border-t"
          page={pagination.page}
          totalPages={pagination.totalPages}
          total={pagination.total}
          limit={pagination.limit}
          onPageChange={setPage}
        />
      </div>

      <Modal open={showWithdraw} onClose={() => !submitting && setShowWithdraw(false)} title={t('wallet.modalTitle')}>
        <form onSubmit={handleWithdraw} className="space-y-4">
          <Input
            label={t('wallet.amountLabel')}
            type="number"
            min={100}
            max={wallet.walletBalance}
            value={form.amountXaf}
            onChange={(e) => setForm({ ...form, amountXaf: e.target.value })}
            required
            disabled={submitting}
          />
          <Input
            label={t('wallet.phoneLabel')}
            type="tel"
            placeholder={t('wallet.phonePh')}
            value={form.phoneNumber}
            onChange={(e) => {
              const phoneNumber = e.target.value.replace(/\D/g, '').slice(0, 9);
              const operator = detectCameroonOperator(phoneNumber);
              const method = paymentMethodForOperator(operator) || form.method;
              setForm({ ...form, phoneNumber, method });
            }}
            required
            disabled={submitting}
          />
          {!totpEnabled ? (
            <p className="text-sm text-amber-800">
              {t('wallet.totpNeeded')}{' '}
              <Link to="/contributor/settings" className="text-brand font-medium hover:underline">
                {tc('totp.openSettings')}
              </Link>
            </p>
          ) : (
            <Input
              label={tc('totp.code')}
              inputMode="numeric"
              autoComplete="one-time-code"
              value={form.totpCode}
              onChange={(e) => setForm({ ...form, totpCode: e.target.value.replace(/[^0-9A-Za-z]/g, '').slice(0, 16) })}
              required
              disabled={submitting}
            />
          )}
          {submitting && (
            <div className="flex items-center justify-center gap-2 text-sm text-navy/60 py-2">
              <Loader className="w-4 h-4 animate-spin text-brand" />
              {t('wallet.processing')}
            </div>
          )}
          <Button type="submit" className="w-full" disabled={submitting || !totpEnabled}>
            {submitting ? t('wallet.processing') : t('wallet.submit')}
          </Button>
        </form>
      </Modal>
    </div>
  );
}
