export type DatePeriod = "week" | "month" | "lastMonth" | "year" | "custom";

export type DateRange = {
  period: DatePeriod;
  start: string;
  end: string;
  valid: boolean;
};

function toDateString(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function nextDay(date: string): string {
  const parsed = new Date(`${date}T00:00:00.000Z`);
  parsed.setUTCDate(parsed.getUTCDate() + 1);
  return toDateString(parsed);
}

function isValidDateString(value: string | undefined): value is string {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return Number.isFinite(parsed.getTime()) && toDateString(parsed) === value;
}

export function getDateRange(
  requestedPeriod: string | undefined,
  requestedStart: string | undefined,
  requestedEnd: string | undefined,
  now = new Date(),
): DateRange {
  const periods: DatePeriod[] = ["week", "month", "lastMonth", "year", "custom"];
  const period = periods.find((value) => value === requestedPeriod) ?? "month";
  const today = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
  );
  const start = new Date(today);
  const end = new Date(today);

  if (period === "week") {
    const weekday = (today.getUTCDay() + 6) % 7;
    start.setUTCDate(start.getUTCDate() - weekday);
  } else if (period === "month") {
    start.setUTCDate(1);
  } else if (period === "lastMonth") {
    start.setUTCDate(1);
    start.setUTCMonth(start.getUTCMonth() - 1);
    end.setUTCDate(0);
  } else if (period === "year") {
    start.setUTCMonth(0, 1);
  } else {
    const valid =
      isValidDateString(requestedStart) &&
      isValidDateString(requestedEnd) &&
      requestedStart <= requestedEnd;
    return {
      period,
      start: requestedStart ?? "",
      end: requestedEnd ?? "",
      valid,
    };
  }

  return { period, start: toDateString(start), end: toDateString(end), valid: true };
}

export function toExclusiveEnd(date: string): string {
  return `${nextDay(date)}T00:00:00.000Z`;
}

export function startOfDay(date: string): string {
  return `${date}T00:00:00.000Z`;
}
