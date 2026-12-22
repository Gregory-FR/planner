import type { Unit } from '@planner/shared';

export interface InterpretedFood {
  /** Corrected, generic name, as it should appear on a shopping list. */
  name: string;
  quantity: number;
  unit: Unit;
  /** Total weight, or null when it can't be told. */
  grams: number | null;
  /** What to look up in the calorie database. */
  searchTerm: string;
  /** Rough figure used to spot wrong matches, or null when there is none. */
  estimatedCaloriesPer100g: number | null;
}

/** Turns what a person typed into foods and amounts. */
export abstract class FoodInterpreter {
  abstract interpret(text: string): Promise<InterpretedFood[]>;
}
