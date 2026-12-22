import { z } from 'zod';
import { unitSchema, type Unit } from './unit.js';

/** Where a calorie figure came from. `unknown` always goes with null calories. */
export const calorieSourceSchema = z.enum([
  'usda',
  'estimate',
  'manual',
  'unknown',
]);
export type CalorieSource = z.infer<typeof calorieSourceSchema>;

export const ingredientSchema = z.object({
  name: z.string().trim().min(1).max(120),
  quantity: z.number().positive().max(100_000),
  unit: unitSchema,
  calories: z.number().nonnegative().max(1_000_000).nullable(),
  calorieSource: calorieSourceSchema,
});
export type Ingredient = z.infer<typeof ingredientSchema>;

export const ingredientsSchema = z.array(ingredientSchema).min(1).max(100);

export const interpretFoodSchema = z.object({
  text: z.string().trim().min(1).max(4000),
});
export type InterpretFoodInput = z.infer<typeof interpretFoodSchema>;

/** Sum of the known calories. */
export function totalCalories(ingredients: readonly Ingredient[]): number {
  return ingredients.reduce((sum, item) => sum + (item.calories ?? 0), 0);
}

export function hasUnknownCalories(ingredients: readonly Ingredient[]): boolean {
  return ingredients.some((item) => item.calories === null);
}

/** Changes the amount and moves the calories with it. */
export function scaleIngredient(item: Ingredient, factor: number): Ingredient {
  return {
    ...item,
    quantity: item.quantity * factor,
    calories: item.calories === null ? null : item.calories * factor,
  };
}

export function formatQuantity(quantity: number, unit: Unit): string {
  const rounded = Number(quantity.toFixed(quantity >= 10 ? 0 : 2));
  // Never show a real amount as zero.
  const shown = rounded === 0 ? '<0.01' : String(rounded);
  if (unit === 'piece') return shown;
  const isWord = ['cup', 'slice', 'clove', 'can', 'package'].includes(unit);
  if (unit === 'pinch') return `${shown} ${rounded > 1 ? 'pinches' : 'pinch'}`;
  return `${shown} ${isWord && rounded > 1 ? `${unit}s` : unit}`;
}
