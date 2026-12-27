/** Heartbeat metrics are considered fresh when healthAt is within this window. */
export const ROUTER_HEALTH_FRESH_MS = 3 * 60 * 1000;

export function isRouterHealthFresh(healthAt, now = Date.now()) {
  if (!healthAt) return false;
  const at = new Date(healthAt).getTime();
  if (!Number.isFinite(at)) return false;
  return now - at < ROUTER_HEALTH_FRESH_MS;
}

/** MikroTik `/system resource get uptime` string — show as-is when present. */
export function formatRouterUptime(uptime) {
  if (uptime == null || uptime === '') return null;
  return String(uptime);
}

export function pickHealthMetrics(healthSnapshot) {
  if (!healthSnapshot || typeof healthSnapshot !== 'object') {
    return { cpuLoad: null, freeMemPct: null, uptime: null, wanRxBytes: null, wanTxBytes: null };
  }
  return {
    cpuLoad: healthSnapshot.cpuLoad ?? healthSnapshot.cpu ?? null,
    freeMemPct: healthSnapshot.freeMemPct ?? healthSnapshot.memPct ?? null,
    uptime: formatRouterUptime(healthSnapshot.uptime),
    wanRxBytes: healthSnapshot.wanRxBytes ?? null,
    wanTxBytes: healthSnapshot.wanTxBytes ?? null,
  };
}