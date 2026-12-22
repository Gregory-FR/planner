import { describe, expect, it } from 'vitest';
import {
  addDays,
  calendarDateSchema,
  dateRangeSchema,
  monthGrid,
  weekdayOf,
  weekFrom,
} from './calendar-date.js';

describe('calendar dates', () => {
  it('rejects impossible dates', () => {
    expect(calendarDateSchema.safeParse('2026-02-29').success).toBe(false);
    expect(calendarDateSchema.safeParse('2028-02-29').success).toBe(true);
    expect(calendarDateSchema.safeParse('12/01/2026').success).toBe(false);
  });

  it('crosses month and year ends', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(weekFrom('2026-12-27')).toEqual({
      from: '2026-12-27',
      to: '2027-01-02',
    });
  });

  it('rejects backwards and oversized ranges', () => {
    expect(
      dateRangeSchema.safeParse({ from: '2026-02-01', to: '2026-01-01' }).success,
    ).toBe(false);
    expect(
      dateRangeSchema.safeParse({ from: '2026-01-01', to: '2026-12-31' }).success,
    ).toBe(false);
  });
});

describe('monthGrid', () => {
  it('pads December 2026 to whole Sunday-first weeks', () => {
    const grid = monthGrid(2026, 12);
    expect(grid[0]).toBe('2026-11-29');
    expect(grid.at(-1)).toBe('2027-01-02');
    expect(grid).toHaveLength(35);
  });

  it('always starts on Sunday and fills whole weeks', () => {
    for (let month = 1; month <= 12; month++) {
      const grid = monthGrid(2027, month);
      expect(weekdayOf(grid[0]!)).toBe(0);
      expect(grid.length % 7).toBe(0);
    }
  });
});
