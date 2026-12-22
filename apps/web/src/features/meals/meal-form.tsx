"use client";

import type { Meal } from "@planner/shared";
import { useState } from "react";
import { Button } from "@/components/button";
import { ErrorMessage } from "@/components/error-message";
import { Field } from "@/components/field";
import { NumberInput } from "@/components/number-input";
import { IngredientEditor } from "@/features/ingredients/ingredient-editor";
import { useSaveMeal } from "./meal-queries";

export function MealForm({ meal, onDone }: { meal?: Meal; onDone: () => void }) {
  const [name, setName] = useState(meal?.name ?? "");
  const [portions, setPortions] = useState(meal?.portions ?? 4);
  const [ingredients, setIngredients] = useState(meal?.ingredients ?? []);
  const [text, setText] = useState("");
  const save = useSaveMeal(meal?.id);
  const ready = name.trim() && ingredients.length > 0 && !text.trim();

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        save.mutate({ name, portions, ingredients }, { onSuccess: onDone });
      }}
    >
      <Field
        label="Name"
        required
        maxLength={120}
        value={name}
        onChange={(event) => setName(event.target.value)}
      />
      <label className="block">
        <span className="mb-1 block text-sm font-medium">Portions it makes</span>
        <NumberInput
          value={portions}
          isValid={(value) =>
            Number.isInteger(value) && value >= 1 && value <= 100
          }
          onValueChange={(value) => value && setPortions(value)}
          className="max-w-28"
        />
      </label>
      <IngredientEditor
        ingredients={ingredients}
        onIngredientsChange={setIngredients}
        text={text}
        onTextChange={setText}
      />
      <ErrorMessage error={save.error} />
      <Button type="submit" disabled={!ready || save.isPending}>
        Save meal
      </Button>
    </form>
  );
}
