import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import api from '../../services/api';
import AuthLayout from '../../components/AuthLayout';
import { Button, Input } from '../../components/ui';
import { totpRequestBody, totpToastMessage } from '../../utils/totp';

export { AdminGuard, AdminLayout } from '../../components/layout/AdminLayout';

export default function AdminLogin() {
  const { t } = useTranslation('auth');
  const { t: tc } = useTranslation('common');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [totpCode, setTotpCode] = useState('');
  const [preAuthToken, setPreAuthToken] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (localStorage.getItem('adminToken')) {
      navigate('/admin/dashboard', { replace: true });
    }
  }, [navigate]);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/api/auth/admin/login', { email, password });
      if (data.needsTotp) {
        setPreAuthToken(data.preAuthToken);
        return;
      }
      localStorage.setItem('adminToken', data.token);
      toast.success(t('login.success'));
      navigate('/admin/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.error || tc('errors.loginFailed'));
    } finally {
      setLoading(false);
    }
  }

  async function handleTotp(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/api/auth/admin/login/totp', { preAuthToken, ...totpRequestBody(totpCode) });
      localStorage.setItem('adminToken', data.token);
      toast.success(t('login.success'));
      navigate('/admin/dashboard');
    } catch (err) {
      toast.error(totpToastMessage(err, tc) || err.response?.data?.error || tc('errors.loginFailed'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout title={preAuthToken ? t('login.totpTitle') : t('adminLogin.title')} subtitle={preAuthToken ? t('login.totpHint') : t('adminLogin.subtitle')}>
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
          <Button type="submit" disabled={loading || totpCode.length < 6} className="w-full">
            {loading ? t('login.submitting') : t('login.totpSubmit')}
          </Button>
        </form>
      ) : (
      <form onSubmit={handleSubmit} className="space-y-5">
        <Input
          label={t('adminLogin.email')}
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <Input
          label={t('adminLogin.password')}
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <Button type="submit" disabled={loading} className="w-full">
          {loading ? t('login.submitting') : t('login.submit')}
        </Button>
      </form>
      )}
    </AuthLayout>
  );
}
