import { addDays, type Household } from '@planner/shared';
import { DateTime } from 'luxon';

/**
 * First day of the week to email about, or null when no email is due.
 * It covers the seven days after the email day, so weeks never overlap.
 */
export function dueWeekStart(
  household: Pick<Household, 'timeZone' | 'emailWeekday' | 'emailHour'>,
  now: Date,
): string | null {
  const local = DateTime.fromJSDate(now, { zone: household.timeZone ?? 'utc' });
  const weekday = local.weekday % 7; // Luxon counts Sunday as 7.
  if (weekday !== household.emailWeekday || local.hour < household.emailHour) {
    return null;
  }
  return addDays(local.toFormat('yyyy-MM-dd'), 1);
}
