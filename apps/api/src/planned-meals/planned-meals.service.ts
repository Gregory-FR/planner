import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import {
  hasUnknownCalories,
  scaleIngredient,
  totalCalories,
  type DateRange,
  type PlannedMeal,
  type PlannedMealInput,
} from '@planner/shared';
import { MealsService } from '../meals/meals.service.js';
import {
  PlannedMealsRepository,
  type StoredPlannedMeal,
} from './planned-meals.repository.js';

@Injectable()
export class PlannedMealsService {
  constructor(
    @Inject(PlannedMealsRepository)
    private readonly plannedMeals: PlannedMealsRepository,
    @Inject(MealsService) private readonly meals: MealsService,
  ) {}

  async list(householdId: string, range: DateRange): Promise<PlannedMeal[]> {
    const stored = await this.plannedMeals.findInRange(householdId, range);
    return stored.map(toPlannedMeal);
  }

  async plan(
    householdId: string,
    input: PlannedMealInput,
  ): Promise<{ id: string }> {
    if (input.kind === 'saved') {
      await this.meals.requireExists(householdId, input.mealId);
    }
    return { id: await this.plannedMeals.create(householdId, input) };
  }

  async remove(householdId: string, id: string): Promise<void> {
    if (!(await this.plannedMeals.remove(householdId, id))) {
      throw new NotFoundException('That meal is no longer on the calendar');
    }
  }
}

function toPlannedMeal({
  basePortions,
  ...stored
}: StoredPlannedMeal): PlannedMeal {
  const ingredients = stored.ingredients.map((item) =>
    scaleIngredient(item, stored.portions / basePortions),
  );
  const calories = totalCalories(ingredients);
  return {
    ...stored,
    ingredients,
    calories,
    caloriesPerPortion: calories / stored.portions,
    hasUnknownCalories: hasUnknownCalories(ingredients),
  };
}
