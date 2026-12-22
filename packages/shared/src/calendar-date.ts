import { z } from 'zod';

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const DAY_MS = 86_400_000;

function toUtc(date: string): Date {
  return new Date(`${date}T00:00:00Z`);
}

function fromUtc(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function isRealDate(value: string): boolean {
  const parsed = toUtc(value);
  return !Number.isNaN(parsed.getTime()) && fromUtc(parsed) === value;
}

/** A calendar day (`YYYY-MM-DD`) with no time or time zone attached. */
export const calendarDateSchema = z
  .string()
  .regex(ISO_DATE, 'Use the YYYY-MM-DD format')
  .refine(isRealDate, 'Not a real date');

export const dateRangeSchema = z
  .object({ from: calendarDateSchema, to: calendarDateSchema })
  .refine(({ from, to }) => from <= to, 'The start must not be after the end')
  .refine(
    ({ from, to }) => daysBetween(from, to) <= 62,
    'The range is limited to 62 days',
  );
export type DateRange = z.infer<typeof dateRangeSchema>;

export function daysBetween(from: string, to: string): number {
  return Math.round((toUtc(to).getTime() - toUtc(from).getTime()) / DAY_MS);
}

export function addDays(date: string, days: number): string {
  return fromUtc(new Date(toUtc(date).getTime() + days * DAY_MS));
}

/** Weekday of a date, where 0 is Sunday. */
export function weekdayOf(date: string): number {
  return toUtc(date).getUTCDay();
}

/** The seven-day range that starts on `from`. */
export function weekFrom(from: string): DateRange {
  return { from, to: addDays(from, 6) };
}

/** Every date shown on a Sunday-first monthly calendar. `month` is 1-12. */
export function monthGrid(year: number, month: number): string[] {
  const first = fromUtc(new Date(Date.UTC(year, month - 1, 1)));
  const last = fromUtc(new Date(Date.UTC(year, month, 0)));
  const start = addDays(first, -weekdayOf(first));
  const end = addDays(last, 6 - weekdayOf(last));
  return Array.from({ length: daysBetween(start, end) + 1 }, (_, i) =>
    addDays(start, i),
  );
}
