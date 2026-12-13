import assert from "node:assert/strict";
import test from "node:test";
import { isProductStockFull } from "../shared/product-purchase-limit";

test("an unset stock limit is unlimited", () => {
  assert.equal(isProductStockFull(null, 500), false);
});

test("a product remains available until its distinct-purchaser stock is full", () => {
  assert.equal(isProductStockFull(30, 29), false);
  assert.equal(isProductStockFull(30, 30), true);
});
