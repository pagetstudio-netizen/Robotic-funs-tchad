import assert from "node:assert/strict";
import test from "node:test";
import { isFirstPaidProductPurchase } from "./referral-commission-policy";

test("only a user's first paid product purchase qualifies for referral commissions", () => {
  assert.equal(isFirstPaidProductPurchase(true, false, []), true);

  assert.equal(isFirstPaidProductPurchase(true, false, [
    { purchasePrice: 700, assignedByAdmin: false },
  ]), false);

  assert.equal(isFirstPaidProductPurchase(true, false, [
    { purchasePrice: 0, assignedByAdmin: false },
  ]), true);
  assert.equal(isFirstPaidProductPurchase(false, false, []), false);
  assert.equal(isFirstPaidProductPurchase(true, true, []), false);
});
