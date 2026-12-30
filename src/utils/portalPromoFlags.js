/** Guest portal promos follow the API (`portal.promos`). Build flag only for legacy builds. */
export function isPortalPromosEnabled() {
  const v = import.meta.env.VITE_PORTAL_PROMOS_ENABLED;
  if (v === 'false') return false;
  if (v === 'true') return true;
  return true;
}

export function isAccessClassesEnabled() {
  return import.meta.env.VITE_ACCESS_CLASSES_ENABLED === 'true';
}