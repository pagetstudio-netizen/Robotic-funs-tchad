export const DAILY_LOGIN_BONUS_AMOUNT = 50;
export const DAILY_LOGIN_BONUS_INTERVAL_MS = 24 * 60 * 60 * 1000;

export function getDailyLoginBonusStatus(
  lastClaimAt: Date | string | null | undefined,
  now: Date = new Date(),
): { canClaim: boolean; nextClaimAt: Date | null } {
  if (!lastClaimAt) return { canClaim: true, nextClaimAt: null };

  const lastClaim = lastClaimAt instanceof Date ? new Date(lastClaimAt) : new Date(lastClaimAt);
  if (!Number.isFinite(lastClaim.getTime())) {
    throw new Error("La date du dernier bonus de connexion est invalide.");
  }

  const nextClaimAt = new Date(lastClaim.getTime() + DAILY_LOGIN_BONUS_INTERVAL_MS);
  return {
    canClaim: now.getTime() >= nextClaimAt.getTime(),
    nextClaimAt,
  };
}
