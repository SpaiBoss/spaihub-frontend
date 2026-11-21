import { Check, Copy, ExternalLink } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import { LocaleLink } from './LocaleLink';
import { Button, Modal } from './ui';

function CopyButton({ text }) {
  const { t } = useTranslation('owner');
  const [done, setDone] = useState(false);

  function copy() {
    navigator.clipboard.writeText(text);
    setDone(true);
    setTimeout(() => setDone(false), 2000);
    toast.success(t('toast.copied'));
  }

  return (
    <button
      type="button"
      onClick={copy}
      className="inline-flex items-center gap-1 text-xs font-medium text-brand hover:text-brand-dark"
    >
      {done ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
      {t('routerTypes.copy')}
    </button>
  );
}

function FieldRow({ field }) {
  return (
    <div className="rounded-lg border border-gray-200 p-3 bg-white">
      <div className="flex items-center justify-between mb-1 gap-2">
        <span className="text-xs font-medium text-navy/70">{field.label}</span>
        <CopyButton text={field.value} />
      </div>
      <code
        className={`block break-all text-sm text-navy select-all ${field.multiline ? 'whitespace-pre-wrap text-xs bg-surface-muted rounded-md p-2' : ''}`}
      >
        {field.value}
      </code>
    </div>
  );
}

/**
 * Owner-facing setup guide for non-MikroTik routers, plus one-time secrets.
 * Prefers structured `setup.steps` (plain language + per-field Copy). Falls back to artifacts.
 *
 * @param {{ open: boolean, onClose: () => void, setup?: object, secrets?: Record<string,string> }} props
 */
export default function NodeSetupModal({ open, onClose, setup, secrets }) {
  const { t } = useTranslation('owner');
  const { t: tc } = useTranslation('common');
  const entries = Object.entries(secrets ?? {});
  const steps = setup?.steps ?? [];
  const artifacts = setup?.artifacts ?? [];
  const checklist = setup?.checklist ?? [];
  const helpSlug = setup?.helpSlug;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={entries.length ? t('routerTypes.secretsTitle') : t('routerTypes.guideTitle')}
    >
      <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
        {entries.length > 0 && (
          <div className="space-y-2">
            <p className="text-sm text-red-700 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
              {t('routerTypes.secretsWarning')}
            </p>
            {entries.map(([name, value]) => (
              <div key={name} className="rounded-lg border border-gray-200 p-3">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-medium text-navy/70">
                    {t(`routerTypes.${name}`, { defaultValue: name })}
                  </span>
                  <CopyButton text={value} />
                </div>
                <code className="block break-all text-sm text-navy select-all">{value}</code>
              </div>
            ))}
          </div>
        )}

        {setup?.intro && (
          <p className="text-sm text-navy/80">{setup.intro}</p>
        )}

        {Array.isArray(setup?.needHelpWith) && setup.needHelpWith.length > 0 && (
          <div className="rounded-lg bg-surface-muted px-3 py-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-navy/50 mb-1">
              {t('routerTypes.youWillNeed')}
            </p>
            <ul className="list-disc pl-4 text-sm text-navy/80 space-y-0.5">
              {setup.needHelpWith.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        )}

        {helpSlug && (
          <LocaleLink
            to={`/help/${helpSlug}`}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-brand hover:text-brand-dark"
          >
            {t('routerTypes.openFullGuide')}
            <ExternalLink className="w-3.5 h-3.5" />
          </LocaleLink>
        )}

        {steps.length > 0 && (
          <ol className="space-y-3">
            {steps.map((step) => {
              // When the one-time secrets banner is showing, skip secret fields so owners
              // do not see / copy the same value twice.
              const fields = (step.fields || []).filter((field) => !(entries.length && field.secret));
              return (
                <li key={step.id || step.title} className="rounded-lg border border-gray-200 p-3 space-y-2">
                  <p className="text-sm font-semibold text-navy">{step.title}</p>
                  {step.body && <p className="text-sm text-navy/75 whitespace-pre-wrap">{step.body}</p>}
                  {fields.length > 0 && (
                    <div className="space-y-2">
                      {fields.map((field) => (
                        <FieldRow key={`${step.id}-${field.label}`} field={field} />
                      ))}
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
        )}

        {steps.length === 0 && artifacts.length === 0 && entries.length === 0 && (
          <p className="text-sm text-navy/60">{t('routerTypes.guideEmpty')}</p>
        )}

        {steps.length === 0 && artifacts.map((artifact) => (
          <div key={artifact.id} className="rounded-lg border border-gray-200 p-3">
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm font-medium text-navy">{artifact.title}</span>
              <CopyButton text={artifact.body} />
            </div>
            <pre className="text-xs bg-surface-muted rounded-lg p-2 overflow-x-auto whitespace-pre-wrap">{artifact.body}</pre>
          </div>
        ))}

        {checklist.length > 0 && (
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-navy/50 mb-1">
              {t('routerTypes.checklistTitle')}
            </p>
            <ol className="list-decimal pl-5 text-sm text-navy/80 space-y-1">
              {checklist.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </div>
        )}

        <Button onClick={onClose} className="w-full">
          {entries.length ? t('routerTypes.saved') : tc('actions.close')}
        </Button>
      </div>
    </Modal>
  );
}
