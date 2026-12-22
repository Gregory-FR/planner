import { dueWeekStart } from './due-week.js';

// Saturday at 9 in Toronto, which is 14:00 UTC in winter.
const settings = { timeZone: 'America/Toronto', emailWeekday: 6, emailHour: 9 };
const at = (iso: string) => dueWeekStart(settings, new Date(iso));

describe('dueWeekStart', () => {
  it('is due from the chosen hour, for the week starting the next day', () => {
    expect(at('2026-12-26T13:59:00Z')).toBeNull();
    expect(at('2026-12-26T14:00:00Z')).toBe('2026-12-27');
    expect(at('2026-12-27T04:59:00Z')).toBe('2026-12-27'); // 23:59 local
    expect(at('2026-12-27T05:00:00Z')).toBeNull(); // Sunday local
  });

  it('follows daylight saving time', () => {
    expect(at('2026-07-04T13:00:00Z')).toBe('2026-07-05');
  });

  it('uses UTC until a time zone is known', () => {
    expect(
      dueWeekStart(
        { ...settings, timeZone: null },
        new Date('2026-12-26T09:00:00Z'),
      ),
    ).toBe('2026-12-27');
  });
});
