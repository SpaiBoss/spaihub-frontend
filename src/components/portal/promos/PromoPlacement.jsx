import OwnerPromoCarousel from './OwnerPromoCarousel';
import SpaiHubPromoStrip from './SpaiHubPromoStrip';

/**
 * Wraps owner carousel (inside card) and SpaiHub strip (below card via shell slot).
 */
export function OwnerPromoPlacement(props) {
  return <OwnerPromoCarousel {...props} />;
}

export function SpaiHubPromoPlacement({ items, locationName, onPromoClick }) {
  return <SpaiHubPromoStrip items={items} locationName={locationName} onPromoClick={onPromoClick} />;
}