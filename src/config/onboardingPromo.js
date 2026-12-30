/** Launch countdown end (Cameroon local). Setup stays free after this; hide banner after this instant. */
export const ONBOARDING_PROMO_END = new Date('2027-01-31T23:59:59+01:00');

export function getOnboardingPromoRemainingMs(now = Date.now()) {
  return ONBOARDING_PROMO_END.getTime() - now;
}

export function isOnboardingPromoActive(now = Date.now()) {
  return getOnboardingPromoRemainingMs(now) > 0;
}