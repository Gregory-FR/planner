import type { DateRange, Ingredient, PlannedMealInput } from '@planner/shared';

export interface StoredPlannedMeal {
  id: string;
  date: string;
  mealId: string | null;
  name: string;
  portions: number;
  /** Ingredients for `basePortions`, which may differ from `portions`. */
  ingredients: Ingredient[];
  basePortions: number;
}

/** Calendar storage. Also serves as the injection token. */
export abstract class PlannedMealsRepository {
  abstract findInRange(
    householdId: string,
    range: DateRange,
  ): Promise<StoredPlannedMeal[]>;
  abstract create(
    householdId: string,
    input: PlannedMealInput,
  ): Promise<string>;
  /** False when the household has no such entry. */
  abstract remove(householdId: string, id: string): Promise<boolean>;
}
