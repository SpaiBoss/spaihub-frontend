import { useAuth } from '../context/AuthContext';
import { usePublicConfig } from './usePublicConfig';

/** Effective platform fee for the signed-in owner (account override or global default). */
export function useOwnerPlatformFee() {
  const { currentOwner } = useAuth();
  const { platformFeePercent: publicDefault } = usePublicConfig();
  const fromProfile = currentOwner?.platformFeePercent;
  const platformFeePercent =
    fromProfile != null && Number.isFinite(Number(fromProfile))
      ? Number(fromProfile)
      : publicDefault;
  return { platformFeePercent };
}