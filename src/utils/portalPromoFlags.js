export function isPortalPromosEnabled() {
  return import.meta.env.VITE_PORTAL_PROMOS_ENABLED === 'true';
}

export function isAccessClassesEnabled() {
  return import.meta.env.VITE_ACCESS_CLASSES_ENABLED === 'true';
}