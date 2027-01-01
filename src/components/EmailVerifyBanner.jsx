import { useState } from 'react';
import { Mail } from 'lucide-react';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Button } from './ui';

export default function EmailVerifyBanner() {
  const { currentOwner } = useAuth();
  const { t } = useTranslation('auth');
  const { t: tc } = useTranslation('common');
  const [resending, setResending] = useState(false);

  if (!currentOwner || currentOwner.emailVerified !== false) {
    return null;
  }

  async function handleResend() {
    if (!currentOwner?.email) return;
    setResending(true);
    try {
      const { data } = await api.post('/api/auth/resend-verification', { email: currentOwner.email });
      toast.success(data.message);
    } catch (err) {
      toast.error(err.response?.data?.error || tc('errors.generic'));
    } finally {
      setResending(false);
    }
  }

  return (
    <div
      className="mb-4 sm:mb-6 flex flex-col sm:flex-row sm:items-center gap-3 rounded-xl border border-amber-200/80 bg-amber-50/90 px-4 py-3 text-sm text-navy/80"
      role="status"
    >
      <div className="flex items-start gap-2.5 min-w-0 flex-1">
        <Mail className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" aria-hidden />
        <p className="leading-relaxed">
          <span className="font-medium text-navy">{t('verifyBanner.title')}</span>
          {' — '}
          {t('verifyBanner.body')}
        </p>
      </div>
      <Button
        type="button"
        variant="secondary"
        className="shrink-0 w-full sm:w-auto text-sm"
        disabled={resending}
        onClick={handleResend}
      >
        {resending ? t('login.resending') : t('login.resend')}
      </Button>
    </div>
  );
}