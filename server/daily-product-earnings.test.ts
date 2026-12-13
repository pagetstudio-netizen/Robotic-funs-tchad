import assert from "node:assert/strict";
import test from "node:test";
import { calculateDailyProductEarnings } from "./daily-product-earnings";

const start = new Date("2026-01-01T12:00:00.000Z");
const basePosition = {
  isActive: true,
  purchaseDate: start,
  lastEarningDate: start,
  dailyEarnings: 125,
  cycleDays: 10,
  totalReturn: 1250,
  daysRemaining: 10,
  totalEarned: 0,
  prepaidEarnings: 0,
};

test("daily earnings are paid only after a full 24 hours", () => {
  assert.equal(
    calculateDailyProductEarnings(basePosition, new Date(start.getTime() + 24 * 60 * 60 * 1000 - 1)).payoutAmount,
    0,
  );
  assert.equal(
    calculateDailyProductEarnings(basePosition, new Date(start.getTime() + 24 * 60 * 60 * 1000)).payoutAmount,
    125,
  );
});

test("missed payout periods accumulate without shifting the 24-hour schedule", () => {
  const result = calculateDailyProductEarnings(
    basePosition,
    new Date(start.getTime() + 3 * 24 * 60 * 60 * 1000 + 1000),
  );

  assert.equal(result.payoutAmount, 375);
  assert.equal(result.payoutDays, 3);
  assert.equal(result.nextDaysRemaining, 7);
  assert.equal(result.nextLastEarningDate.toISOString(), "2026-01-04T12:00:00.000Z");
});

test("previously accrued but unpaid earnings are preserved after a policy change", () => {
  const result = calculateDailyProductEarnings({
    ...basePosition,
    lastEarningDate: new Date(start.getTime() + 3 * 24 * 60 * 60 * 1000),
    daysRemaining: 7,
    totalEarned: 375,
  }, new Date(start.getTime() + 3 * 24 * 60 * 60 * 1000 + 1000));

  assert.equal(result.payoutAmount, 375);
  assert.equal(result.payoutDays, 3);
  assert.equal(result.nextDaysRemaining, 7);
});

test("already paid earnings are not credited twice", () => {
  const result = calculateDailyProductEarnings({
    ...basePosition,
    lastEarningDate: new Date(start.getTime() + 2 * 24 * 60 * 60 * 1000),
    daysRemaining: 8,
    totalEarned: 250,
    prepaidEarnings: 250,
  }, new Date(start.getTime() + 3 * 24 * 60 * 60 * 1000));

  assert.equal(result.payoutAmount, 125);
  assert.equal(result.nextPrepaidEarnings, 375);
});

test("the last claim completes the position and never exceeds its total return", () => {
  const result = calculateDailyProductEarnings({
    ...basePosition,
    lastEarningDate: new Date(start.getTime() + 9 * 24 * 60 * 60 * 1000),
    daysRemaining: 1,
    totalEarned: 1125,
    prepaidEarnings: 1125,
  }, new Date(start.getTime() + 20 * 24 * 60 * 60 * 1000));

  assert.equal(result.payoutAmount, 125);
  assert.equal(result.nextTotalEarned, 1250);
  assert.equal(result.nextPrepaidEarnings, 1250);
  assert.equal(result.nextDaysRemaining, 0);
  assert.equal(result.nextIsActive, false);
});

test("inactive or revoked positions do not accrue further earnings", () => {
  const result = calculateDailyProductEarnings(
    { ...basePosition, isActive: false },
    new Date(start.getTime() + 24 * 60 * 60 * 1000),
  );

  assert.equal(result.payoutAmount, 0);
  assert.equal(result.daysToAccrue, 0);
});
