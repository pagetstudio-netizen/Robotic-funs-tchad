const DAY_MS = 24 * 60 * 60 * 1000;

export type DailyProductEarningsInput = {
  isActive: boolean;
  purchaseDate: Date | string;
  lastEarningDate: Date | string | null;
  dailyEarnings: number | string;
  cycleDays: number | string;
  totalReturn: number | string;
  daysRemaining: number;
  totalEarned: number | string;
  prepaidEarnings: number | string | null;
};

export type DailyProductEarningsCalculation = {
  payoutAmount: number;
  payoutDays: number;
  daysToAccrue: number;
  nextLastEarningDate: Date;
  nextDaysRemaining: number;
  nextTotalEarned: number;
  nextPrepaidEarnings: number;
  nextIsActive: boolean;
};

function toAmount(value: number | string | null | undefined): number {
  const amount = Number(value ?? 0);
  return Number.isFinite(amount) ? Math.max(0, amount) : 0;
}

function toDate(value: Date | string | null | undefined): Date | null {
  if (value == null) return null;
  const date = value instanceof Date ? new Date(value) : new Date(value);
  return Number.isFinite(date.getTime()) ? date : null;
}

function toMoney(value: number): number {
  return Number(Math.max(0, value).toFixed(2));
}

export function calculateDailyProductEarnings(
  position: DailyProductEarningsInput,
  now: Date = new Date(),
): DailyProductEarningsCalculation {
  const dailyEarnings = toAmount(position.dailyEarnings);
  const cycleDays = Math.max(0, Math.floor(toAmount(position.cycleDays)));
  const totalReturn = toAmount(position.totalReturn) || dailyEarnings * cycleDays;
  const daysRemaining = Math.max(0, Math.floor(toAmount(position.daysRemaining)));
  const accrued = Math.min(totalReturn, toAmount(position.totalEarned));
  const alreadyPaid = Math.min(totalReturn, toAmount(position.prepaidEarnings));
  const lastEarningDate =
    toDate(position.lastEarningDate) ?? toDate(position.purchaseDate) ?? new Date(now);

  const elapsedPeriods = position.isActive
    ? Math.max(0, Math.floor((now.getTime() - lastEarningDate.getTime()) / DAY_MS))
    : 0;
  const daysToAccrue = Math.min(elapsedPeriods, daysRemaining);
  const nextDaysRemaining = Math.max(0, daysRemaining - daysToAccrue);
  const nextTotalEarned = Math.min(totalReturn, accrued + dailyEarnings * daysToAccrue);
  const payoutAmount = toMoney(Math.max(0, nextTotalEarned - alreadyPaid));
  const nextPrepaidEarnings = Math.min(totalReturn, alreadyPaid + payoutAmount);
  const unpaidAccruedDays = dailyEarnings > 0
    ? Math.ceil(Math.max(0, accrued - alreadyPaid) / dailyEarnings)
    : 0;
  const payoutDays = Math.min(cycleDays, unpaidAccruedDays + daysToAccrue);
  const nextLastEarningDate = new Date(lastEarningDate.getTime() + daysToAccrue * DAY_MS);
  const nextIsActive = position.isActive && nextDaysRemaining > 0;

  return {
    payoutAmount,
    payoutDays,
    daysToAccrue,
    nextLastEarningDate,
    nextDaysRemaining,
    nextTotalEarned: toMoney(nextTotalEarned),
    nextPrepaidEarnings: toMoney(nextPrepaidEarnings),
    nextIsActive,
  };
}
