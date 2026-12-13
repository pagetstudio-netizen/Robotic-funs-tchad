interface ProductPurchaseSpinAwardsInput {
  isPaidPurchase: boolean;
  assignedByAdmin: boolean;
  isFirstPaidProductPurchase: boolean;
  isReferred: boolean;
}

export function getProductPurchaseSpinAwards({
  isPaidPurchase,
  assignedByAdmin,
  isFirstPaidProductPurchase,
  isReferred,
}: ProductPurchaseSpinAwardsInput) {
  const qualifies = isPaidPurchase && !assignedByAdmin && isReferred;

  return {
    buyerSpins: qualifies ? 1 : 0,
    sponsorSpins: qualifies && isFirstPaidProductPurchase ? 1 : 0,
  };
}
