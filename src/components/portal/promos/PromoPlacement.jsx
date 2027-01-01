import OwnerPromoCarousel from './OwnerPromoCarousel';
import SpaiHubPromoStrip from './SpaiHubPromoStrip';

/**
 * Wraps owner carousel (inside card) and SpaiHub strip (below card via shell slot).
 */
export function OwnerPromoPlacement({ messagingMode = 'captive', ...props }) {
  return <OwnerPromoCarousel messagingMode={messagingMode} {...props} />;
}

export function SpaiHubPromoPlacement({
  items,
  locationName,
  guestLabel,
  onPromoClick,
  messagingMode = 'captive',
  analyticsRouterToken,
}) {
  return (
    <SpaiHubPromoStrip
      items={items}
      locationName={locationName}
      guestLabel={guestLabel}
      onPromoClick={onPromoClick}
      messagingMode={messagingMode}
      analyticsRouterToken={analyticsRouterToken}
    />
  );
}