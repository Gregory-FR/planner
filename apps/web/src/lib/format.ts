function toDate(date: string): Date {
  return new Date(`${date}T00:00:00Z`);
}

function formatter(options: Intl.DateTimeFormatOptions) {
  const format = new Intl.DateTimeFormat("en", { ...options, timeZone: "UTC" });
  return (date: string) => format.format(toDate(date));
}

export const formatDay = formatter({ month: "long", day: "numeric" });
export const formatShortDay = formatter({ month: "short", day: "numeric" });
export const formatLongDay = formatter({
  weekday: "long",
  month: "long",
  day: "numeric",
});
export const formatMonth = formatter({ month: "long", year: "numeric" });

export function formatCalories(calories: number): string {
  return `${Math.round(calories).toLocaleString("en")} kcal`;
}

/** Today where the person is, as `YYYY-MM-DD`. */
export function localToday(): string {
  const now = new Date();
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}
