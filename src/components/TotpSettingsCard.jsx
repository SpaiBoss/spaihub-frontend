import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Shield } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import api from '../services/api';
import { Card, Button, Input } from './ui';
import { totpRequestBody, totpToastMessage } from '../utils/totp';

export default function TotpSettingsCard({
  apiBase,
  totpEnabled,
  onChanged,
}) {
  const { t } = useTranslation('common');
  const [step, setStep] = useState(totpEnabled ? 'on' : 'off');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [setup, setSetup] = useState(null);
  const [backupCodes, setBackupCodes] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (backupCodes) return;
    setStep(totpEnabled ? 'on' : 'off');
  }, [totpEnabled, backupCodes]);

  async function startSetup(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const { data } = await api.post(`${apiBase}/totp/start`, { currentPassword: password });
      setSetup(data);
      setPassword('');
      setStep('scan');
    } catch (err) {
      toast.error(totpToastMessage(err, t) || t('totp.startFailed'));
    } finally {
      setBusy(false);
    }
  }

  async function confirmSetup(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const { data } = await api.post(`${apiBase}/totp/confirm`, { code });
      setBackupCodes(data.backupCodes);
      setCode('');
      setSetup(null);
      setStep('codes');
      onChanged?.(true);
    } catch (err) {
      toast.error(totpToastMessage(err, t) || t('totp.badCode'));
    } finally {
      setBusy(false);
    }
  }

  async function disable(e) {
    e.preventDefault();
    setBusy(true);
    try {
      await api.post(`${apiBase}/totp/disable`, {
        currentPassword: password,
        ...totpRequestBody(code),
      });
      toast.success(t('totp.disabled'));
      setPassword('');
      setCode('');
      setStep('off');
      onChanged?.(false);
    } catch (err) {
      toast.error(totpToastMessage(err, t) || t('totp.disableFailed'));
    } finally {
      setBusy(false);
    }
  }

  async function regenerate(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const { data } = await api.post(`${apiBase}/backup-codes/regenerate`, totpRequestBody(code));
      setBackupCodes(data.backupCodes);
      setCode('');
      setStep('codes');
      toast.success(t('totp.backupNew'));
    } catch (err) {
      toast.error(totpToastMessage(err, t) || t('totp.badCode'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className="max-w-xl">
      <div className="flex items-center gap-2 mb-1">
        <Shield className="w-4 h-4 text-brand" />
        <h3 className="font-semibold text-navy">{t('totp.title')}</h3>
      </div>
      <p className="text-sm text-navy/50 mb-6">{t('totp.hint')}</p>

      {step === 'off' && (
        <form onSubmit={startSetup} className="space-y-4">
          <Input
            label={t('totp.currentPassword')}
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <Button type="submit" disabled={busy}>
            {busy ? t('totp.starting') : t('totp.enable')}
          </Button>
        </form>
      )}

      {step === 'scan' && setup && (
        <form onSubmit={confirmSetup} className="space-y-4">
          <p className="text-sm text-navy/70">{t('totp.scan')}</p>
          <img src={setup.qrDataUrl} alt="" className="w-52 h-52 border border-gray-100 rounded-lg" />
          <p className="text-xs text-navy/50 break-all font-mono">{setup.secret}</p>
          <Input
            label={t('totp.code')}
            inputMode="numeric"
            autoComplete="one-time-code"
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
            required
            minLength={6}
          />
          <Button type="submit" disabled={busy || code.length !== 6}>
            {busy ? t('totp.confirming') : t('totp.confirm')}
          </Button>
        </form>
      )}

      {step === 'codes' && backupCodes && (
        <div className="space-y-4">
          <p className="text-sm text-navy/70">{t('totp.saveBackup')}</p>
          <ul className="grid grid-cols-2 gap-2 font-mono text-sm bg-surface-muted p-3 rounded-lg">
            {backupCodes.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(backupCodes.join('\n'));
                  toast.success(t('totp.copied'));
                } catch {
                  toast.error(t('totp.badCode'));
                }
              }}
            >
              {t('totp.copyCodes')}
            </Button>
            <Button
              type="button"
              onClick={() => {
                setBackupCodes(null);
                setStep('on');
              }}
            >
              {t('totp.savedBackup')}
            </Button>
          </div>
        </div>
      )}

      {step === 'on' && (
        <div className="space-y-6">
          <p className="text-sm text-emerald-700">{t('totp.enabled')}</p>
          <form onSubmit={regenerate} className="space-y-3">
            <Input
              label={t('totp.code')}
              inputMode="numeric"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              required
            />
            <Button type="submit" disabled={busy}>
              {busy ? t('totp.updating') : t('totp.regenerate')}
            </Button>
          </form>
          <form onSubmit={disable} className="space-y-3 border-t border-gray-100 pt-4">
            <Input
              label={t('totp.currentPassword')}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <Input
              label={t('totp.code')}
              inputMode="numeric"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              required
            />
            <Button type="submit" disabled={busy} className="bg-red-600 hover:bg-red-700">
              {busy ? t('totp.updating') : t('totp.disable')}
            </Button>
          </form>
        </div>
      )}
    </Card>
  );
}
