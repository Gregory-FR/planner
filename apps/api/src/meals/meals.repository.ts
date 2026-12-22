import type { MealInput } from '@planner/shared';

export type StoredMeal = MealInput & { id: string };

/** Saved meal storage. Also serves as the injection token. */
export abstract class MealsRepository {
  abstract findAll(householdId: string): Promise<StoredMeal[]>;
  abstract exists(householdId: string, id: string): Promise<boolean>;
  abstract create(householdId: string, input: MealInput): Promise<StoredMeal>;
  /** Null when the household has no such meal. */
  abstract update(
    householdId: string,
    id: string,
    input: MealInput,
  ): Promise<StoredMeal | null>;
  /** Hides the meal from the list; false when the household has no such meal. */
  abstract archive(householdId: string, id: string): Promise<boolean>;
}
