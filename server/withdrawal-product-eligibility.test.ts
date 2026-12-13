import assert from "node:assert/strict";
import test from "node:test";
import { hasQualifyingActiveProduct } from "./withdrawal-product-eligibility";

const activeProductPosition = {
  isActive: true,
  isRevoked: false,
  daysRemaining: 20,
};

test("any active product qualifies for withdrawal", () => {
  assert.equal(hasQualifyingActiveProduct([activeProductPosition]), true);
});

test("completed, inactive, and revoked products do not qualify for withdrawal", () => {
  assert.equal(
    hasQualifyingActiveProduct([{ ...activeProductPosition, daysRemaining: 0 }]),
    false,
  );
  assert.equal(
    hasQualifyingActiveProduct([{ ...activeProductPosition, isActive: false }]),
    false,
  );
  assert.equal(
    hasQualifyingActiveProduct([{ ...activeProductPosition, isRevoked: true }]),
    false,
  );
});
