import api from '../services/api';

export function trackPortalPromoEvent(routerToken, payload) {
  if (!routerToken) return;
  api.post(`/portal/${routerToken}/promo-event`, payload).catch(() => {});
}