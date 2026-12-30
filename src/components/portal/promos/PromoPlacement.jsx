import OwnerPromoCarousel from './OwnerPromoCarousel';
import SpaiHubPromoStrip from './SpaiHubPromoStrip';

/**
 * Wraps owner carousel (inside card) and SpaiHub strip (below card via shell slot).
 */
export function OwnerPromoPlacement(props) {
  return <OwnerPromoCarousel {...props} />;
}

export function SpaiHubPromoPlacement({ items, locationName, guestLabel, onPromoClick }) {
  return (
    <SpaiHubPromoStrip
      items={items}
      locationName={locationName}
      guestLabel={guestLabel}
      onPromoClick={onPromoClick}
    />
  );
}