export type WithdrawalProductPosition = {
  isActive: boolean;
  isRevoked: boolean;
  daysRemaining: number;
};

export function hasQualifyingActiveProduct(
  positions: WithdrawalProductPosition[],
): boolean {
  return positions.some((position) =>
    position.isActive
    && !position.isRevoked
    && position.daysRemaining > 0,
  );
}
