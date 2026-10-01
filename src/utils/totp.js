export function totpRequestBody(value) {
  const raw = String(value || '').replace(/\s/g, '');
  if (/^\d{6}$/.test(raw)) return { totpCode: raw };
  if (raw.length >= 8) return { backupCode: raw };
  return { totpCode: raw };
}

export function totpToastMessage(err, t) {
  const code = err.response?.data?.code;
  if (code === 'TOTP_LOCKED') return t('totp.locked');
  if (code === 'TOTP_REQUIRED') return t('totp.required');
  if (code === 'TOTP_INVALID') return t('totp.badCode');
  if (code === 'TOTP_MISSING') return t('totp.missing');
  return err.response?.data?.error;
}
