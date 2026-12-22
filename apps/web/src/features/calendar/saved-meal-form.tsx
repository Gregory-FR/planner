"use client";

import { useState } from "react";
import { Button } from "@/components/button";
import { ErrorMessage } from "@/components/error-message";
import { useMeals } from "@/features/meals/meal-queries";
import { formatCalories } from "@/lib/format";
import { usePlanMeal } from "./planned-meal-queries";
import { PortionsField } from "./portions-field";

export function SavedMealForm({
  date,
  onDone,
}: {
  date: string;
  onDone: () => void;
}) {
  const meals = useMeals();
  const plan = usePlanMeal();
  const [mealId, setMealId] = useState<string | null>(null);
  const [portions, setPortions] = useState(1);

  if (meals.data?.length === 0) {
    return (
      <p className="text-muted">
        You have no saved meals yet. Add some on the Meals page, or go back and
        choose “Something else”.
      </p>
    );
  }

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (!mealId) return;
        plan.mutate({ kind: "saved", date, mealId, portions }, { onSuccess: onDone });
      }}
    >
      <fieldset>
        <legend className="mb-1 text-sm font-medium">Meal</legend>
        <div className="max-h-72 divide-y divide-line overflow-y-auto rounded-lg border border-line">
          {meals.data?.map((meal) => (
            <label
              key={meal.id}
              className="flex min-h-11 cursor-pointer items-center gap-3 px-3 py-2 has-checked:bg-accent-soft"
            >
              <input
                type="radio"
                name="meal"
                className="accent-accent"
                checked={mealId === meal.id}
                onChange={() => {
                  setMealId(meal.id);
                  setPortions(meal.portions);
                }}
              />
              <span className="flex-1">{meal.name}</span>
              <span className="text-sm tabular-nums text-muted">
                {formatCalories(meal.caloriesPerPortion)}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <PortionsField value={portions} onChange={setPortions} />
      <ErrorMessage error={meals.error ?? plan.error} />
      <Button type="submit" disabled={!mealId || plan.isPending}>
        Add to calendar
      </Button>
    </form>
  );
}
