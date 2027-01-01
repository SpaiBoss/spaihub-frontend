import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import AuthLayout, { AuthLink } from '../../components/AuthLayout.jsx';
import { Button, Input } from '../../components/ui';
import { useLocale } from '../../i18n/useLocale';
import { totpRequestBody, totpToastMessage } from '../../utils/totp';

export default function Login() {
  const { t } = useTranslation('auth');
  const { t: te } = useTranslation('common');
  const { lang } = useLocale();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [totpCode, setTotpCode] = useState('');
  const [preAuthToken, setPreAuthToken] = useState(null);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [showResend, setShowResend] = useState(false);
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) navigate('/dashboard', { replace: true });
  }, [isAuthenticated, navigate]);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/api/auth/login', { email, password, preferredLocale: lang });
      if (data.needsTotp) {
        setPreAuthToken(data.preAuthToken);
        return;
      }
      login(data.token, data.owner);
      toast.success(t('login.success'));
      navigate('/dashboard');
    } catch (err) {
      const msg = err.response?.data?.error || te('errors.loginFailed');
      toast.error(msg);
      setShowResend(/not active|verify your email|non actif|e-mail|not verified/i.test(msg));
    } finally {
      setLoading(false);
    }
  }

  async function handleTotp(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/api/auth/login/totp', { preAuthToken, ...totpRequestBody(totpCode) });
      login(data.token, data.owner);
      toast.success(t('login.success'));
      navigate('/dashboard');
    } catch (err) {
      toast.error(totpToastMessage(err, te) || err.response?.data?.error || te('errors.loginFailed'));
    } finally {
      setLoading(false);
    }
  }

  async function handleResendVerification() {
    if (!email.trim()) {
      toast.error(t('login.enterEmailFirst'));
      return;
    }
    setResending(true);
    try {
      const { data } = await api.post('/api/auth/resend-verification', { email });
      toast.success(data.message);
    } catch (err) {
      toast.error(err.response?.data?.error || te('errors.generic'));
    } finally {
      setResending(false);
    }
  }

  return (
    <AuthLayout title={preAuthToken ? t('login.totpTitle') : t('login.title')} subtitle={preAuthToken ? t('login.totpHint') : t('login.subtitle')}>
      {preAuthToken ? (
        <form onSubmit={handleTotp} className="space-y-5">
          <Input
            label={t('login.totpTitle')}
            inputMode="numeric"
            autoComplete="one-time-code"
            value={totpCode}
            onChange={(e) => setTotpCode(e.target.value.replace(/[^0-9A-Za-z]/g, '').slice(0, 16))}
            required
          />
          <Button type="submit" disabled={loading || totpCode.length < 6} className="w-full py-3" size="lg">
            {loading ? t('login.submitting') : t('login.totpSubmit')}
          </Button>
        </form>
      ) : (
      <form onSubmit={handleSubmit} className="space-y-5">
        <Input
          label={t('login.email')}
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          autoComplete="email"
        />
        <div>
          <Input
            label={t('login.password')}
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
          />
          <div className="text-right mt-2">
            <AuthLink to="/forgot-password">{t('login.forgot')}</AuthLink>
          </div>
        </div>
        <Button type="submit" disabled={loading} className="w-full py-3" size="lg">
          {loading ? t('login.submitting') : t('login.submit')}
        </Button>
        {showResend && (
          <button
            type="button"
            onClick={handleResendVerification}
            disabled={resending}
            className="w-full text-sm text-brand hover:text-brand/80 font-medium"
          >
            {resending ? t('login.resending') : t('login.resend')}
          </button>
        )}
        <p className="text-center text-sm text-navy/60">
          {t('login.noAccount')} <AuthLink to="/register">{t('login.createOne')}</AuthLink>
        </p>
      </form>
      )}
    </AuthLayout>
  );
}
