import assert from "node:assert/strict";
import test from "node:test";
import {
  DAILY_LOGIN_BONUS_AMOUNT,
  DAILY_LOGIN_BONUS_INTERVAL_MS,
  getDailyLoginBonusStatus,
} from "../shared/daily-login-bonus";

test("the daily login bonus is 50 FCFA and is available without a previous claim", () => {
  assert.equal(DAILY_LOGIN_BONUS_AMOUNT, 50);
  assert.deepEqual(getDailyLoginBonusStatus(null), { canClaim: true, nextClaimAt: null });
});

test("the login bonus becomes available exactly 24 hours after the previous claim", () => {
  const previousClaim = new Date("2026-01-01T12:34:56.000Z");
  const before = new Date(previousClaim.getTime() + DAILY_LOGIN_BONUS_INTERVAL_MS - 1);
  const due = new Date(previousClaim.getTime() + DAILY_LOGIN_BONUS_INTERVAL_MS);

  assert.equal(getDailyLoginBonusStatus(previousClaim, before).canClaim, false);
  assert.equal(
    getDailyLoginBonusStatus(previousClaim, due).nextClaimAt?.toISOString(),
    due.toISOString(),
  );
  assert.equal(getDailyLoginBonusStatus(previousClaim, due).canClaim, true);
});
