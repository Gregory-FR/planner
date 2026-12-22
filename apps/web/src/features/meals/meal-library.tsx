"use client";

import type { Meal } from "@planner/shared";
import { useState } from "react";
import { Button } from "@/components/button";
import { ErrorMessage } from "@/components/error-message";
import { Modal } from "@/components/modal";
import { formatCalories } from "@/lib/format";
import { MealForm } from "./meal-form";
import { useDeleteMeal, useMeals } from "./meal-queries";

export function MealLibrary() {
  const meals = useMeals();
  const remove = useDeleteMeal();
  const [editing, setEditing] = useState<Meal | "new" | null>(null);
  const close = () => setEditing(null);

  return (
    <section>
      <div className="mb-6 flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">Saved meals</h1>
        <Button onClick={() => setEditing("new")}>New meal</Button>
      </div>
      <ErrorMessage error={meals.error ?? remove.error} />
      {meals.data?.length === 0 && (
        <p className="text-muted">
          Save the meals you make often, then add them to any day in two clicks.
        </p>
      )}
      <ul className="divide-y divide-line">
        {meals.data?.map((meal) => (
          <li key={meal.id} className="flex flex-wrap items-center gap-2 py-3">
            <div className="min-w-48 flex-1">
              <p className="font-medium">{meal.name}</p>
              <p className="text-sm text-muted">
                {formatCalories(meal.caloriesPerPortion)}
                {meal.hasUnknownCalories && "+"} per portion, makes{" "}
                {meal.portions}
              </p>
            </div>
            <Button variant="secondary" onClick={() => setEditing(meal)}>
              Edit<span className="sr-only"> {meal.name}</span>
            </Button>
            <Button
              variant="quiet"
              disabled={remove.isPending}
              onClick={() => {
                if (confirm(`Delete ${meal.name}? Days that already use it keep it.`)) {
                  remove.mutate(meal.id);
                }
              }}
            >
              Delete<span className="sr-only"> {meal.name}</span>
            </Button>
          </li>
        ))}
      </ul>
      {editing && (
        <Modal
          title={editing === "new" ? "New meal" : `Edit ${editing.name}`}
          onClose={close}
        >
          <MealForm meal={editing === "new" ? undefined : editing} onDone={close} />
        </Modal>
      )}
    </section>
  );
}
