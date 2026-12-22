"use client";

import type { Ingredient } from "@planner/shared";
import { useState } from "react";
import { Button } from "@/components/button";
import { ErrorMessage } from "@/components/error-message";
import { Field } from "@/components/field";
import { IngredientEditor } from "@/features/ingredients/ingredient-editor";
import { usePlanMeal } from "./planned-meal-queries";
import { PortionsField } from "./portions-field";

const MAX_NAME = 120;

export function ManualMealForm({
  date,
  onDone,
}: {
  date: string;
  onDone: () => void;
}) {
  const plan = usePlanMeal();
  const [name, setName] = useState("");
  const [text, setText] = useState("");
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [portions, setPortions] = useState(1);
  const defaultName = ingredients
    .map((item) => item.name)
    .join(", ")
    .slice(0, MAX_NAME);

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        plan.mutate(
          {
            kind: "manual",
            date,
            name: name.trim() || defaultName,
            portions,
            ingredients,
          },
          { onSuccess: onDone },
        );
      }}
    >
      <IngredientEditor
        ingredients={ingredients}
        onIngredientsChange={setIngredients}
        text={text}
        onTextChange={setText}
      />
      <Field
        label="Name (optional)"
        maxLength={MAX_NAME}
        placeholder={defaultName}
        value={name}
        onChange={(event) => setName(event.target.value)}
      />
      <PortionsField value={portions} onChange={setPortions} />
      <ErrorMessage error={plan.error} />
      <Button
        type="submit"
        disabled={ingredients.length === 0 || !!text.trim() || plan.isPending}
      >
        Add to calendar
      </Button>
    </form>
  );
}
