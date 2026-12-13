type PreviousProductPurchase = {
  purchasePrice?: number | string | null;
  productPrice?: number | string | null;
  isFree?: boolean | null;
  assignedByAdmin?: boolean;
};

export function isFirstPaidProductPurchase(
  isPaidPurchase: boolean,
  assignedByAdmin: boolean,
  previousPurchases: PreviousProductPurchase[],
): boolean {
  return isPaidPurchase
    && !assignedByAdmin
    && !previousPurchases.some((purchase) => {
      if (purchase.isFree || purchase.assignedByAdmin) return false;
      const price = Number(purchase.purchasePrice ?? purchase.productPrice);
      return Number.isFinite(price) && price > 0;
    });
}
