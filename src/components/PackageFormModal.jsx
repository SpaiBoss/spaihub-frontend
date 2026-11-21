import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toMinutes, toMegabytes, formatDuration, formatOwnerPackageSummary } from '../utils/packages.js';
import HelpTip from './HelpTip';

function durationToParts(minutes) {
  if (minutes % 1440 === 0 && minutes >= 1440) {
    return { value: minutes / 1440, unit: 'days' };
  }
  if (minutes % 60 === 0 && minutes >= 60) {
    return { value: minutes / 60, unit: 'hours' };
  }
  return { value: minutes || 60, unit: 'minutes' };
}

function dataToParts(mb) {
  if (mb && mb >= 1024 && mb % 1024 === 0) {
    return { value: mb / 1024, unit: 'GB' };
  }
  return { value: mb || 1, unit: 'MB' };
}

const defaultForm = () => ({
  name: '',
  type: 'TIME_BASED',
  priceXaf: 500,
  uploadSpeedMbPerSec: 1,
  maxSharedDevices: 1,
  browseDurationValue: 1,
  browseDurationUnit: 'hours',
  timeDataCapEnabled: true,
  timeDataCapValue: 2,
  timeDataCapUnit: 'GB',
  dataAllowanceValue: 1,
  dataAllowanceUnit: 'GB',
  expiryValue: 1,
  expiryUnit: 'days',
});

function buildPayload(form) {
  const uploadSpeedMbPerSec = Number(form.uploadSpeedMbPerSec) || 1;

  if (form.type === 'TIME_BASED') {
    const durationMinutes = toMinutes(form.browseDurationValue, form.browseDurationUnit);
    const dataCapMb = form.timeDataCapEnabled
      ? toMegabytes(form.timeDataCapValue, form.timeDataCapUnit)
      : null;

    return {
      name: form.name.trim(),
      type: 'TIME_BASED',
      durationMinutes,
      priceXaf: Number(form.priceXaf),
      dataCapMb,
      uploadSpeedMbPerSec,
      maxSharedDevices: Math.max(1, Math.min(20, Number(form.maxSharedDevices) || 1)),
    };
  }

  return {
    name: form.name.trim(),
    type: 'DATA_BASED',
    durationMinutes: toMinutes(form.expiryValue, form.expiryUnit),
    priceXaf: Number(form.priceXaf),
    dataCapMb: toMegabytes(form.dataAllowanceValue, form.dataAllowanceUnit),
    uploadSpeedMbPerSec,
    maxSharedDevices: Math.max(1, Math.min(20, Number(form.maxSharedDevices) || 1)),
  };
}

function validateForm(form, t) {
  if (!form.name?.trim()) return t('toast.nameRequired');
  if (!form.priceXaf || Number(form.priceXaf) <= 0) return t('toast.priceRequired');

  const uploadSpeed = Number(form.uploadSpeedMbPerSec);
  if (!uploadSpeed || uploadSpeed <= 0) return t('toast.uploadRequired');
  if (uploadSpeed > 100) return t('toast.uploadMax');

  const sharedDevices = Number(form.maxSharedDevices);
  if (!sharedDevices || sharedDevices < 1 || sharedDevices > 20) {
    return t('toast.sharedRange');
  }

  if (form.type === 'TIME_BASED') {
    const durationMinutes = toMinutes(form.browseDurationValue, form.browseDurationUnit);
    if (durationMinutes <= 0) return t('packages.durationRequired');
    if (form.timeDataCapEnabled) {
      const cap = toMegabytes(form.timeDataCapValue, form.timeDataCapUnit);
      if (cap <= 0) return t('packages.capRequired');
    }
  } else {
    const dataCapMb = toMegabytes(form.dataAllowanceValue, form.dataAllowanceUnit);
    const expiryMinutes = toMinutes(form.expiryValue, form.expiryUnit);
    if (dataCapMb <= 0) return t('packages.allowanceRequired');
    if (expiryMinutes <= 0) return t('packages.expiryRequired');
  }

  return null;
}

/**
 * @param {{ open: boolean, onClose: () => void, onSubmit: (payload: object) => Promise<void>, initialPackage?: object|null, gating?: {
 *   timeBased?: boolean, dataBased?: boolean, fairUseCap?: boolean, perUserSpeed?: boolean,
 *   approximateCap?: boolean, softSpeed?: boolean, notes?: Array<{code:string,message:string}>
 * }|null }} props
 */
export default function PackageFormModal({ open, onClose, onSubmit, initialPackage = null, gating = null }) {
  const { t } = useTranslation('owner');
  const { t: tc } = useTranslation('common');
  const [form, setForm] = useState(defaultForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Defaults match MikroTik: everything allowed. Only restrict when the API sent gating.
  const canTime = gating ? gating.timeBased !== false : true;
  const canData = gating ? gating.dataBased !== false : true;
  const canFairUse = gating ? gating.fairUseCap !== false : true;
  const canSpeed = gating ? gating.perUserSpeed !== false : true;

  useEffect(() => {
    if (!open) return;
    setError('');
    if (initialPackage) {
      const browse = durationToParts(initialPackage.durationMinutes);
      const data = dataToParts(initialPackage.dataCapMb);
      setForm({
        name: initialPackage.name,
        type: initialPackage.type || 'TIME_BASED',
        priceXaf: initialPackage.priceXaf,
        uploadSpeedMbPerSec: initialPackage.uploadSpeedMbPerSec ?? 1,
        maxSharedDevices: initialPackage.maxSharedDevices ?? 1,
        browseDurationValue: browse.value,
        browseDurationUnit: browse.unit,
        timeDataCapEnabled: !!initialPackage.dataCapMb && initialPackage.type === 'TIME_BASED',
        timeDataCapValue: data.value,
        timeDataCapUnit: data.unit,
        dataAllowanceValue: initialPackage.type === 'DATA_BASED' ? data.value : 1,
        dataAllowanceUnit: initialPackage.type === 'DATA_BASED' ? data.unit : 'GB',
        expiryValue: initialPackage.type === 'DATA_BASED' ? durationToParts(initialPackage.durationMinutes).value : 1,
        expiryUnit: initialPackage.type === 'DATA_BASED' ? durationToParts(initialPackage.durationMinutes).unit : 'days',
      });
    } else {
      const next = defaultForm();
      // Prefer a type the location can sell when opening a blank form.
      if (!canData && canTime) next.type = 'TIME_BASED';
      if (!canFairUse) next.timeDataCapEnabled = false;
      setForm(next);
    }
  }, [open, initialPackage, canData, canTime, canFairUse]);

  const preview = (() => {
    const err = validateForm(form, t);
    if (err) return null;
    return formatOwnerPackageSummary(buildPayload(form));
  })();

  async function handleSubmit(e) {
    e.preventDefault();
    const err = validateForm(form, t);
    if (err) {
      setError(err);
      return;
    }
    setLoading(true);
    setError('');
    try {
      await onSubmit(buildPayload(form));
      onClose();
    } catch (submitErr) {
      setError(submitErr.response?.data?.error || t('toast.pkgSaveFailed'));
    } finally {
      setLoading(false);
    }
  }

  if (!open) return null;

  const fieldClass =
    'px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-brand focus:border-brand outline-none text-sm text-navy min-w-0';
  const inputClass = `w-full ${fieldClass}`;
  const splitRowClass = 'grid grid-cols-[minmax(6rem,1fr)_9rem] gap-2';
  const labelClass = 'block text-sm font-medium text-navy mb-1';
  const hintClass = 'text-xs text-navy/60 mt-1';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white rounded-xl shadow-xl w-full max-w-xl max-h-[90vh] overflow-y-auto p-6">
        <h3 className="text-lg font-bold text-navy mb-1">
          {initialPackage ? t('packages.edit') : t('packages.create')}
        </h3>
        <p className="text-sm text-navy/60 mb-5 font-medium">
          {t('packages.intro')}
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className={labelClass}>{t('packages.name')}</label>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder={t('packages.namePh')}
              required
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>{t('packages.type')}</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                {
                  value: 'TIME_BASED',
                  title: t('packages.timeTitle'),
                  desc: t('packages.timeDesc'),
                  allowed: canTime,
                },
                {
                  value: 'DATA_BASED',
                  title: t('packages.dataTitle'),
                  desc: t('packages.dataDesc'),
                  allowed: canData,
                },
              ].map((option) => (
                <button
                  key={option.value}
                  type="button"
                  disabled={!option.allowed}
                  onClick={() => option.allowed && setForm({ ...form, type: option.value })}
                  className={`text-left p-4 rounded-xl border-2 transition-colors ${
                    !option.allowed
                      ? 'border-gray-100 bg-gray-50 opacity-60 cursor-not-allowed'
                      : form.type === option.value
                        ? 'border-brand bg-brand/5'
                        : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <p className="font-bold text-navy">{option.title}</p>
                  <p className="text-xs text-navy/60 mt-1 font-medium">{option.desc}</p>
                  {!option.allowed && (
                    <p className="text-xs text-red-700 mt-2 font-medium">{t('packages.gatedUnavailable')}</p>
                  )}
                </button>
              ))}
            </div>
          </div>

          {gating?.approximateCap && (
            <p className="text-xs text-amber-800 bg-amber-50 border border-amber-100 rounded-lg px-3 py-2">
              {t('packages.approximateCap')}
            </p>
          )}
          {gating?.softSpeed && (
            <p className="text-xs text-amber-800 bg-amber-50 border border-amber-100 rounded-lg px-3 py-2">
              {t('packages.softSpeed')}
            </p>
          )}
          {gating && !canSpeed && (
            <p className="text-xs text-navy/70 bg-surface-muted border border-gray-200 rounded-lg px-3 py-2">
              {t('packages.noSpeed')}
            </p>
          )}

          <div>
            <label className={labelClass}>{t('packages.price')}</label>
            <input
              type="number"
              min={1}
              value={form.priceXaf}
              onChange={(e) => setForm({ ...form, priceXaf: e.target.value })}
              required
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>
              {t('packages.shared')}
              <HelpTip slug="create-family-package" />
            </label>
            <input
              type="number"
              min={1}
              max={20}
              step={1}
              value={form.maxSharedDevices}
              onChange={(e) => setForm({ ...form, maxSharedDevices: e.target.value })}
              required
              className={inputClass}
            />
            <p className={hintClass}>
              {t('packages.sharedHint')}
            </p>
          </div>

          <div>
            <label className={labelClass}>{t('packages.upload')}</label>
            <input
              type="number"
              min={1}
              max={100}
              step={1}
              value={form.uploadSpeedMbPerSec}
              onChange={(e) => setForm({ ...form, uploadSpeedMbPerSec: e.target.value })}
              required
              disabled={!canSpeed}
              className={`${inputClass} disabled:bg-gray-50 disabled:text-navy/50`}
            />
            <p className={hintClass}>
              {canSpeed ? t('packages.uploadHint') : t('packages.noSpeed')}
            </p>
          </div>

          {form.type === 'TIME_BASED' && (
            <>
              <div>
                <label className={labelClass}>{t('packages.duration')}</label>
                <div className={splitRowClass}>
                  <input
                    type="number"
                    min={1}
                    value={form.browseDurationValue}
                    onChange={(e) => setForm({ ...form, browseDurationValue: e.target.value })}
                    className={fieldClass}
                  />
                  <select
                    value={form.browseDurationUnit}
                    onChange={(e) => setForm({ ...form, browseDurationUnit: e.target.value })}
                    className={fieldClass}
                  >
                    <option value="minutes">{t('packages.minutes')}</option>
                    <option value="hours">{t('packages.hours')}</option>
                    <option value="days">{t('packages.days')}</option>
                  </select>
                </div>
                <p className={hintClass}>
                  {t('packages.durationHint')}
                  {form.browseDurationValue
                    ? ` · ${formatDuration(toMinutes(form.browseDurationValue, form.browseDurationUnit))}`
                    : ''}
                </p>
              </div>

              <div className="rounded-xl border border-gray-200 p-4 space-y-3">
                <div className="flex items-center gap-1">
                  <label className={`flex items-center gap-2 ${canFairUse ? 'cursor-pointer' : 'cursor-not-allowed opacity-60'}`}>
                    <input
                      type="checkbox"
                      checked={form.timeDataCapEnabled && canFairUse}
                      disabled={!canFairUse}
                      onChange={(e) => setForm({ ...form, timeDataCapEnabled: e.target.checked })}
                      className="rounded border-gray-300 text-brand focus:ring-brand"
                    />
                    <span className="text-sm font-medium text-navy">
                      {t('packages.fairUse')}
                    </span>
                  </label>
                  <HelpTip slug="hidden-fair-use" />
                </div>
                {!canFairUse && (
                  <p className={hintClass}>{t('packages.fairUseUnavailable')}</p>
                )}
                {form.timeDataCapEnabled && (
                  <div className={splitRowClass}>
                    <input
                      type="number"
                      min={1}
                      value={form.timeDataCapValue}
                      onChange={(e) => setForm({ ...form, timeDataCapValue: e.target.value })}
                      className={fieldClass}
                    />
                    <select
                      value={form.timeDataCapUnit}
                      onChange={(e) => setForm({ ...form, timeDataCapUnit: e.target.value })}
                      className={fieldClass}
                    >
                      <option value="MB">{t('packages.mb')}</option>
                      <option value="GB">{t('packages.gb')}</option>
                    </select>
                  </div>
                )}
                {form.timeDataCapEnabled ? (
                  <p className={hintClass}>
                    {t('packages.fairUseOn')}
                  </p>
                ) : (
                  <p className={hintClass}>{t('packages.fairUseOff')}</p>
                )}
              </div>
            </>
          )}

          {form.type === 'DATA_BASED' && (
            <>
              <div>
                <label className={labelClass}>{t('packages.allowance')}</label>
                <div className={splitRowClass}>
                  <input
                    type="number"
                    min={1}
                    value={form.dataAllowanceValue}
                    onChange={(e) => setForm({ ...form, dataAllowanceValue: e.target.value })}
                    className={fieldClass}
                  />
                  <select
                    value={form.dataAllowanceUnit}
                    onChange={(e) => setForm({ ...form, dataAllowanceUnit: e.target.value })}
                    className={fieldClass}
                  >
                    <option value="MB">{t('packages.mb')}</option>
                    <option value="GB">{t('packages.gb')}</option>
                  </select>
                </div>
                <p className={hintClass}>{t('packages.allowanceHint')}</p>
              </div>

              <div>
                <label className={labelClass}>{t('packages.expiryPeriod')}</label>
                <div className={splitRowClass}>
                  <input
                    type="number"
                    min={1}
                    value={form.expiryValue}
                    onChange={(e) => setForm({ ...form, expiryValue: e.target.value })}
                    className={fieldClass}
                  />
                  <select
                    value={form.expiryUnit}
                    onChange={(e) => setForm({ ...form, expiryUnit: e.target.value })}
                    className={fieldClass}
                  >
                    <option value="minutes">{t('packages.minutes')}</option>
                    <option value="hours">{t('packages.hours')}</option>
                    <option value="days">{t('packages.days')}</option>
                  </select>
                </div>
                <p className={hintClass}>
                  {t('packages.expiryHint')}
                  {form.expiryValue
                    ? ` · ${formatDuration(toMinutes(form.expiryValue, form.expiryUnit))}`
                    : ''}
                </p>
              </div>
            </>
          )}

          {preview && (
            <div className="rounded-xl bg-gray-50 border border-gray-200 p-4">
              <p className="text-xs font-medium text-navy/60 uppercase tracking-wide">{t('packages.preview')}</p>
              <p className="text-sm font-medium text-navy mt-1">{preview}</p>
            </div>
          )}

          {error && <p className="text-sm text-red-600">{error}</p>}

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2.5 border border-gray-200 rounded-lg text-navy font-medium hover:bg-gray-50"
            >
              {tc('actions.cancel')}
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-4 py-2.5 bg-brand text-white rounded-lg font-medium hover:bg-brand/90 disabled:opacity-50"
            >
              {loading ? tc('actions.saving') : initialPackage ? t('locations.saveChanges') : t('packages.createBtn')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
