import { useEffect, useState } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { CheckCircle, XCircle, Loader } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import api from '../../services/api';
import AuthLayout from '../../components/AuthLayout';

export default function VerifyEmail() {
  const { t } = useTranslation('auth');
  const { isAuthenticated, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [status, setStatus] = useState('loading');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const token = params.get('token');
    if (!token) {
      setStatus('error');
      setMessage(t('verify.noToken'));
      return;
    }

    api
      .get(`/api/auth/verify-email?token=${token}`)
      .then(async (res) => {
        setStatus('success');
        setMessage(res.data.message);
        if (isAuthenticated) {
          await refreshProfile().catch(() => {});
        }
      })
      .catch((err) => {
        setStatus('error');
        setMessage(err.response?.data?.error || t('verify.failed'));
      });
  }, [params, t]);

  return (
    <AuthLayout title={t('verify.title')}>
      <div className="text-center py-4">
        {status === 'loading' && <Loader className="w-12 h-12 text-brand animate-spin mx-auto" />}
        {status === 'success' && <CheckCircle className="w-12 h-12 text-green-500 mx-auto" />}
        {status === 'error' && <XCircle className="w-12 h-12 text-red-500 mx-auto" />}
        <p className="mt-4 text-gray-600">{message}</p>
        {status !== 'loading' && (
          isAuthenticated ? (
            <button
              type="button"
              className="inline-block mt-6 text-brand hover:text-brand/80 font-medium"
              onClick={() => navigate('/dashboard')}
            >
              {t('verify.goDashboard')}
            </button>
          ) : (
            <Link to="/login" className="inline-block mt-6 text-brand hover:text-brand/80 font-medium">
              {t('verify.goLogin')}
            </Link>
          )
        )}
      </div>
    </AuthLayout>
  );
}
