import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Sparkles } from 'lucide-react';
import { getOnboardingPromoRemainingMs, isOnboardingPromoActive } from '../../config/onboardingPromo';

function splitRemaining(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const days = Math.floor(total / 86400);
  const hours = Math.floor((total % 86400) / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  return { days, hours, minutes, seconds };
}

function Unit({ value, label }) {
  return (
    <div className="flex flex-col items-center min-w-[3.25rem] sm:min-w-[4rem]">
      <span className="font-mono text-2xl sm:text-4xl font-bold tabular-nums leading-none text-white">
        {String(value).padStart(2, '0')}
      </span>
      <span className="mt-1 text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-white/70">
        {label}
      </span>
    </div>
  );
}

export default function OnboardingPromoCountdown({ variant = 'hero' }) {
  const { t } = useTranslation('marketing');
  const [remainingMs, setRemainingMs] = useState(() =>
    typeof window !== 'undefined' ? getOnboardingPromoRemainingMs() : null
  );

  useEffect(() => {
    if (!isOnboardingPromoActive()) {
      setRemainingMs(0);
      return undefined;
    }
    const tick = () => setRemainingMs(getOnboardingPromoRemainingMs());
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  if (remainingMs == null || remainingMs <= 0) {
    return null;
  }

  const { days, hours, minutes, seconds } = splitRemaining(remainingMs);
  const compact = variant === 'strip';

  return (
    <div
      className={
        compact
          ? 'w-full border-b border-amber-400/30 bg-gradient-to-r from-amber-500/95 via-amber-600/95 to-brand/90 text-white shadow-lg shadow-black/20'
          : 'rounded-2xl border-2 border-amber-400/55 bg-gradient-to-br from-amber-500/25 via-navy/40 to-brand/35 backdrop-blur-md p-4 sm:p-5 shadow-[0_12px_40px_rgba(0,0,0,0.35)]'
      }
      role="status"
      aria-live="polite"
    >
      <div className={compact ? 'mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6' : ''}>
        <div className={compact ? 'flex items-start gap-2.5 min-w-0' : 'flex items-start gap-3'}>
          <span
            className={`shrink-0 rounded-lg bg-white/15 p-2 ${compact ? 'hidden sm:inline-flex' : 'inline-flex'}`}
            aria-hidden
          >
            <Sparkles className="h-5 w-5 text-amber-100" />
          </span>
          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-bold uppercase tracking-[0.14em] text-amber-100">
              {t('landing.promoBadge')}
            </p>
            <p
              className={`mt-0.5 font-semibold text-white leading-snug ${
                compact ? 'text-sm sm:text-base' : 'text-base sm:text-lg'
              }`}
            >
              {t('landing.promoTitle')}
            </p>
            {!compact && (
              <p className="mt-1 text-xs sm:text-sm text-white/75 leading-relaxed">
                {t('landing.promoSubtitle')}
              </p>
            )}
          </div>
        </div>
        <div
          className={`flex items-center justify-center gap-2 sm:gap-3 ${
            compact ? 'sm:shrink-0' : 'mt-4 pt-1 border-t border-white/15 sm:mt-5'
          }`}
        >
          <Unit value={days} label={t('landing.promoDays')} />
          <span className="text-white/50 font-light text-xl sm:text-2xl pb-4">:</span>
          <Unit value={hours} label={t('landing.promoHours')} />
          <span className="text-white/50 font-light text-xl sm:text-2xl pb-4">:</span>
          <Unit value={minutes} label={t('landing.promoMinutes')} />
          <span className="text-white/50 font-light text-xl sm:text-2xl pb-4">:</span>
          <Unit value={seconds} label={t('landing.promoSeconds')} />
        </div>
      </div>
    </div>
  );
}