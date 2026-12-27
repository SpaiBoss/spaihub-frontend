export const TIME_ALERT_THRESHOLDS_SEC = [600, 300, 60];

export function timeAlertStorageKey(alertKey, thresholdSec) {
  return `portal-time-alert-${alertKey}-${thresholdSec}`;
}

export function dataAlertStorageKey(alertKey, thresholdPct) {
  return `portal-data-alert-${alertKey}-${thresholdPct}`;
}

/** @returns {number|null} first threshold (seconds) that applies now, or null */
export function activeTimeThreshold(remainingMs) {
  if (remainingMs <= 0) return null;
  const sec = remainingMs / 1000;
  for (const th of TIME_ALERT_THRESHOLDS_SEC) {
    if (sec <= th) return th;
  }
  return null;
}