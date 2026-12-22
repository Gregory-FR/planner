import { z } from 'zod';
import { calendarDateSchema } from './calendar-date.js';
import { ingredientsSchema, type Ingredient } from './ingredient.js';

const portionsSchema = z.number().positive().max(100);

export const plannedMealInputSchema = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('saved'),
    date: calendarDateSchema,
    mealId: z.uuid(),
    portions: portionsSchema,
  }),
  z.object({
    kind: z.literal('manual'),
    date: calendarDateSchema,
    name: z.string().trim().min(1).max(120),
    portions: portionsSchema,
    ingredients: ingredientsSchema,
  }),
]);
export type PlannedMealInput = z.infer<typeof plannedMealInputSchema>;

/** A meal on the calendar. Ingredients are the amounts for all its portions. */
export interface PlannedMeal {
  id: string;
  date: string;
  mealId: string | null;
  name: string;
  portions: number;
  ingredients: Ingredient[];
  calories: number;
  caloriesPerPortion: number;
  hasUnknownCalories: boolean;
}
