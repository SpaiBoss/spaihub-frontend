/**
 * Portal promos (guest strip, owner carousel, locations link).
 * Enabled by default; set VITE_PORTAL_PROMOS_ENABLED=false on the frontend Render service to disable (rebuild).
 */
export function isPortalPromosEnabled() {
  const raw = import.meta.env.VITE_PORTAL_PROMOS_ENABLED;
  if (raw === 'false' || raw === '0') return false;
  return true;
}

export function isAccessClassesEnabled() {
  return import.meta.env.VITE_ACCESS_CLASSES_ENABLED === 'true';
}