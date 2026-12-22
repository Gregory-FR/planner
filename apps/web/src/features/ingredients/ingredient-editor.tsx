"use client";

import {
  scaleIngredient,
  totalCalories,
  type Ingredient,
} from "@planner/shared";
import { useMutation } from "@tanstack/react-query";
import { useId } from "react";
import { Button } from "@/components/button";
import { ErrorMessage } from "@/components/error-message";
import { NumberInput } from "@/components/number-input";
import { api } from "@/lib/api-client";
import { formatCalories } from "@/lib/format";

async function interpret(text: string): Promise<Ingredient[]> {
  const found = await api<Ingredient[]>("POST", "/nutrition/interpret", { text });
  if (found.length === 0) {
    throw new Error("No food found in that. Try something like “200 g rice”.");
  }
  return found;
}

/** The parent owns the text so it can hold off saving until it is looked up. */
export function IngredientEditor({
  ingredients,
  onIngredientsChange,
  text,
  onTextChange,
}: {
  ingredients: Ingredient[];
  onIngredientsChange: (ingredients: Ingredient[]) => void;
  text: string;
  onTextChange: (text: string) => void;
}) {
  const id = useId();
  const lookUp = useMutation({
    mutationFn: interpret,
    onSuccess: (found) => {
      onIngredientsChange([...ingredients, ...found]);
      onTextChange("");
    },
  });

  const replace = (index: number, next: Ingredient) =>
    onIngredientsChange(ingredients.map((item, i) => (i === index ? next : item)));

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor={id} className="mb-1 block text-sm font-medium">
          What is in it?
        </label>
        <textarea
          id={id}
          rows={4}
          maxLength={4000}
          value={text}
          disabled={lookUp.isPending}
          onChange={(event) => onTextChange(event.target.value)}
          placeholder={"500 g ground beef\n2 cans kidney beans\n1 onion"}
          className="w-full rounded-lg border border-line bg-surface p-3"
        />
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <Button
            variant="secondary"
            disabled={!text.trim() || lookUp.isPending}
            onClick={() => lookUp.mutate(text)}
          >
            {lookUp.isPending ? "Looking up…" : "Look up calories"}
          </Button>
          <ErrorMessage error={lookUp.error} />
        </div>
      </div>

      {ingredients.length > 0 && (
        <div>
          <ul className="divide-y divide-line border-y border-line">
            {ingredients.map((item, index) => (
              <IngredientRow
                // Rows have no id; name and position are stable while editing.
                key={`${index}-${item.name}`}
                item={item}
                onChange={(next) => replace(index, next)}
                onRemove={() =>
                  onIngredientsChange(ingredients.filter((_, i) => i !== index))
                }
              />
            ))}
          </ul>
          <p className="mt-2 text-right text-sm font-medium tabular-nums">
            {formatCalories(totalCalories(ingredients))} in total
          </p>
        </div>
      )}
    </div>
  );
}

function IngredientRow({
  item,
  onChange,
  onRemove,
}: {
  item: Ingredient;
  onChange: (item: Ingredient) => void;
  onRemove: () => void;
}) {
  return (
    <li className="flex flex-wrap items-center gap-2 py-2">
      <div className="min-w-32 flex-1">
        <p className="font-medium">{item.name}</p>
        {item.calorieSource === "estimate" && (
          <p className="text-xs text-muted">Calories are an estimate</p>
        )}
        {item.calories === null && (
          <p className="text-xs text-danger">Calories unknown, enter them here</p>
        )}
      </div>
      <NumberInput
        aria-label={`Amount of ${item.name} in ${item.unit}`}
        value={item.quantity}
        isValid={(value) => value > 0 && value <= 100_000}
        onValueChange={(quantity) =>
          quantity && onChange(scaleIngredient(item, quantity / item.quantity))
        }
        className="max-w-20 text-right"
      />
      <span className="w-14 text-sm text-muted">{item.unit}</span>
      <NumberInput
        aria-label={`Calories in ${item.name}`}
        value={item.calories}
        allowEmpty
        isValid={(value) => value >= 0 && value <= 1_000_000}
        onValueChange={(calories) =>
          onChange({
            ...item,
            calories,
            calorieSource: calories === null ? "unknown" : "manual",
          })
        }
        className="max-w-20 text-right"
      />
      <span className="text-sm text-muted">kcal</span>
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove ${item.name}`}
        className="grid size-11 place-items-center rounded-lg text-xl text-muted hover:bg-sunken hover:text-danger"
      >
        ×
      </button>
    </li>
  );
}
