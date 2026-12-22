"use client";

import { monthGrid, type PlannedMeal } from "@planner/shared";
import { useState } from "react";
import { Button } from "@/components/button";
import { ErrorMessage } from "@/components/error-message";
import { formatCalories, formatDay, formatMonth } from "@/lib/format";
import { DayModal } from "./day-modal";
import { usePlannedMeals } from "./planned-meal-queries";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const SHOWN_PER_DAY = 3;

/** Calories for one person who eats one portion of everything. */
export function caloriesPerPerson(meals: readonly PlannedMeal[]): number {
  return meals.reduce((sum, meal) => sum + meal.caloriesPerPortion, 0);
}

export function Calendar({ today }: { today: string }) {
  const [month, setMonth] = useState(today.slice(0, 7));
  const [openDate, setOpenDate] = useState<string | null>(null);

  const [year, monthNumber] = month.split("-").map(Number) as [number, number];
  const days = monthGrid(year, monthNumber);
  const planned = usePlannedMeals({ from: days[0]!, to: days.at(-1)! });
  const byDate = Map.groupBy(planned.data ?? [], (meal) => meal.date);

  const move = (offset: number) =>
    setMonth(
      new Date(Date.UTC(year, monthNumber - 1 + offset, 1))
        .toISOString()
        .slice(0, 7),
    );

  return (
    <section>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <h1 className="mr-auto text-2xl font-semibold">
          {formatMonth(`${month}-01`)}
        </h1>
        <Button variant="secondary" onClick={() => setMonth(today.slice(0, 7))}>
          Today
        </Button>
        <Button
          variant="secondary"
          aria-label="Previous month"
          onClick={() => move(-1)}
        >
          ‹
        </Button>
        <Button
          variant="secondary"
          aria-label="Next month"
          onClick={() => move(1)}
        >
          ›
        </Button>
      </div>
      <ErrorMessage error={planned.error} />

      <div
        aria-hidden
        className="grid grid-cols-7 pb-2 text-center text-xs font-medium text-muted sm:text-sm"
      >
        {WEEKDAYS.map((day) => (
          <span key={day}>{day}</span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-px overflow-hidden rounded-xl border border-line bg-line">
        {days.map((date) => (
          <DayCell
            key={date}
            date={date}
            meals={byDate.get(date) ?? []}
            isToday={date === today}
            isOtherMonth={!date.startsWith(month)}
            onOpen={() => setOpenDate(date)}
          />
        ))}
      </div>
      {openDate && (
        <DayModal
          date={openDate}
          meals={byDate.get(openDate) ?? []}
          onClose={() => setOpenDate(null)}
        />
      )}
    </section>
  );
}

function DayCell({
  date,
  meals,
  isToday,
  isOtherMonth,
  onOpen,
}: {
  date: string;
  meals: PlannedMeal[];
  isToday: boolean;
  isOtherMonth: boolean;
  onOpen: () => void;
}) {
  const calories = formatCalories(caloriesPerPerson(meals));
  const hidden = meals.length - SHOWN_PER_DAY;
  const summary = meals.length
    ? `${meals.map((meal) => meal.name).join(", ")}, ${calories} per person`
    : "nothing planned";

  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`${formatDay(date)}, ${summary}`}
      aria-current={isToday ? "date" : undefined}
      className={`flex min-h-20 min-w-0 flex-col items-stretch gap-1 p-1.5 text-left -outline-offset-2 hover:bg-accent-soft sm:min-h-28 sm:p-2 ${
        isOtherMonth ? "bg-sunken text-muted" : "bg-surface"
      }`}
    >
      <span
        className={`grid size-7 place-items-center rounded-full text-sm tabular-nums ${
          isToday ? "bg-accent font-semibold text-on-accent" : ""
        }`}
      >
        {Number(date.slice(8))}
      </span>
      {meals.length > 0 && (
        <>
          <span className="hidden flex-col gap-0.5 sm:flex">
            {meals.slice(0, SHOWN_PER_DAY).map((meal) => (
              <span
                key={meal.id}
                className="truncate rounded bg-accent-soft px-1.5 py-0.5 text-xs"
              >
                {meal.name}
              </span>
            ))}
            {hidden > 0 && (
              <span className="px-1.5 text-xs text-muted">{hidden} more</span>
            )}
          </span>
          <span className="flex flex-wrap gap-1 sm:hidden">
            {meals.slice(0, 5).map((meal) => (
              <span key={meal.id} className="size-1.5 rounded-full bg-accent" />
            ))}
          </span>
          <span className="mt-auto hidden text-xs tabular-nums text-muted sm:block">
            {calories}
          </span>
        </>
      )}
    </button>
  );
}
