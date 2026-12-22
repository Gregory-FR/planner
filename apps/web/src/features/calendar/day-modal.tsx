"use client";

import { formatQuantity, type PlannedMeal } from "@planner/shared";
import { useState } from "react";
import { Button } from "@/components/button";
import { ErrorMessage } from "@/components/error-message";
import { Modal } from "@/components/modal";
import { formatCalories, formatLongDay } from "@/lib/format";
import { caloriesPerPerson } from "./calendar";
import { ManualMealForm } from "./manual-meal-form";
import { useRemovePlannedMeal } from "./planned-meal-queries";
import { SavedMealForm } from "./saved-meal-form";

type View = "day" | "choose" | "saved" | "manual";

export function DayModal({
  date,
  meals,
  onClose,
}: {
  date: string;
  meals: PlannedMeal[];
  onClose: () => void;
}) {
  const [view, setView] = useState<View>("day");
  const backToDay = () => setView("day");

  return (
    <Modal title={formatLongDay(date)} onClose={onClose}>
      {view === "day" && (
        <PlannedMealList meals={meals} onAdd={() => setView("choose")} />
      )}
      {view === "choose" && (
        <div className="grid gap-3 sm:grid-cols-2">
          <Choice
            title="Saved meal"
            detail="Pick one you entered before"
            onClick={() => setView("saved")}
          />
          <Choice
            title="Something else"
            detail="Type what is in it"
            onClick={() => setView("manual")}
          />
        </div>
      )}
      {view === "saved" && <SavedMealForm date={date} onDone={backToDay} />}
      {view === "manual" && <ManualMealForm date={date} onDone={backToDay} />}
      {view !== "day" && (
        <Button variant="quiet" className="mt-4" onClick={backToDay}>
          Back to the day
        </Button>
      )}
    </Modal>
  );
}

function Choice({
  title,
  detail,
  onClick,
}: {
  title: string;
  detail: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-xl border border-line p-4 text-left hover:border-accent hover:bg-accent-soft"
    >
      <span className="block font-semibold">{title}</span>
      <span className="text-sm text-muted">{detail}</span>
    </button>
  );
}

function PlannedMealList({
  meals,
  onAdd,
}: {
  meals: PlannedMeal[];
  onAdd: () => void;
}) {
  const remove = useRemovePlannedMeal();
  return (
    <div className="space-y-4">
      {meals.length === 0 ? (
        <p className="text-muted">Nothing planned yet.</p>
      ) : (
        <>
          <ul className="divide-y divide-line">
            {meals.map((meal) => (
              <li key={meal.id} className="flex items-start gap-3 py-3">
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{meal.name}</p>
                  <p className="text-sm text-muted">
                    {formatCalories(meal.caloriesPerPortion)}
                    {meal.hasUnknownCalories && "+"} per portion,{" "}
                    {meal.portions}{" "}
                    {meal.portions === 1 ? "portion" : "portions"}
                  </p>
                  <details className="mt-1 text-sm">
                    <summary className="cursor-pointer text-muted">
                      Ingredients
                    </summary>
                    <ul className="mt-1">
                      {meal.ingredients.map((item, index) => (
                        <li key={index}>
                          {formatQuantity(item.quantity, item.unit)} {item.name}
                        </li>
                      ))}
                    </ul>
                  </details>
                </div>
                <button
                  type="button"
                  aria-label={`Remove ${meal.name}`}
                  disabled={remove.isPending}
                  onClick={() => remove.mutate(meal.id)}
                  className="grid size-11 shrink-0 place-items-center rounded-lg text-xl text-muted hover:bg-sunken hover:text-danger"
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
          <p className="flex justify-between border-t border-line pt-3 font-semibold">
            <span>One portion of each</span>
            <span className="tabular-nums">
              {formatCalories(caloriesPerPerson(meals))}
            </span>
          </p>
        </>
      )}
      <ErrorMessage error={remove.error} />
      <Button className="w-full" aria-label="Add a meal" onClick={onAdd}>
        <span aria-hidden className="text-xl leading-none">
          +
        </span>
        Add a meal
      </Button>
    </div>
  );
}
