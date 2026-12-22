import { z } from 'zod';
import { ingredientsSchema, type Ingredient } from './ingredient.js';

export const mealInputSchema = z.object({
  name: z.string().trim().min(1).max(120),
  portions: z.number().int().min(1).max(100),
  ingredients: ingredientsSchema,
});
export type MealInput = z.infer<typeof mealInputSchema>;

/** A saved meal that can be planned again and again. */
export interface Meal {
  id: string;
  name: string;
  portions: number;
  ingredients: Ingredient[];
  caloriesPerPortion: number;
  hasUnknownCalories: boolean;
}
