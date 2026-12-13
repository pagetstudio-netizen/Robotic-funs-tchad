export function isProductStockFull(
  stockLimit: number | null | undefined,
  distinctPurchaserCount: number,
): boolean {
  return stockLimit != null && distinctPurchaserCount >= stockLimit;
}
