import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import {
  hasUnknownCalories,
  totalCalories,
  type Meal,
  type MealInput,
} from '@planner/shared';
import { MealsRepository, type StoredMeal } from './meals.repository.js';

@Injectable()
export class MealsService {
  constructor(
    @Inject(MealsRepository) private readonly meals: MealsRepository,
  ) {}

  async list(householdId: string): Promise<Meal[]> {
    return (await this.meals.findAll(householdId)).map(toMeal);
  }

  async create(householdId: string, input: MealInput): Promise<Meal> {
    return toMeal(await this.meals.create(householdId, input));
  }

  async update(
    householdId: string,
    id: string,
    input: MealInput,
  ): Promise<Meal> {
    const updated = await this.meals.update(householdId, id, input);
    if (!updated) throw mealNotFound();
    return toMeal(updated);
  }

  async remove(householdId: string, id: string): Promise<void> {
    if (!(await this.meals.archive(householdId, id))) throw mealNotFound();
  }

  async requireExists(householdId: string, id: string): Promise<void> {
    if (!(await this.meals.exists(householdId, id))) throw mealNotFound();
  }
}

function toMeal(stored: StoredMeal): Meal {
  return {
    ...stored,
    caloriesPerPortion: totalCalories(stored.ingredients) / stored.portions,
    hasUnknownCalories: hasUnknownCalories(stored.ingredients),
  };
}

function mealNotFound(): NotFoundException {
  return new NotFoundException('That meal no longer exists');
}
