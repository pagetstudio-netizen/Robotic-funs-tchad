export const CHAD_TIME_ZONE = "Africa/Ndjamena";

export function getHourInTimeZone(
  date: Date,
  timeZone = CHAD_TIME_ZONE,
): number {
  const hour = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hour: "2-digit",
    hourCycle: "h23",
  }).format(date);
  return Number(hour);
}

export function isWithinHourWindow(
  date: Date,
  startHour: number,
  endHour: number,
  timeZone = CHAD_TIME_ZONE,
): boolean {
  if (
    !Number.isInteger(startHour) ||
    !Number.isInteger(endHour) ||
    startHour < 0 ||
    endHour > 24 ||
    startHour >= endHour
  ) {
    return false;
  }

  const localHour = getHourInTimeZone(date, timeZone);
  return localHour >= startHour && localHour < endHour;
}
