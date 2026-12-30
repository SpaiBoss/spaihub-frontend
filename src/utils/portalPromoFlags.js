/**
 * Sole operator switch for portal promos (guest strip, owner carousel UI).
 * Set on the **frontend** Render service; requires a new build/deploy.
 */
export function isPortalPromosEnabled() {
  return import.meta.env.VITE_PORTAL_PROMOS_ENABLED === 'true';
}

export function isAccessClassesEnabled() {
  return import.meta.env.VITE_ACCESS_CLASSES_ENABLED === 'true';
}