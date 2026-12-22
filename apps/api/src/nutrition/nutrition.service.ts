import {
  BadGatewayException,
  Inject,
  Injectable,
  Logger,
} from '@nestjs/common';
import type { CalorieSource, Ingredient } from '@planner/shared';
import { CalorieDatabase, type CalorieMatch } from './calorie-database.js';
import type { FoodInterpreter, InterpretedFood } from './food-interpreter.js';

/** Interpreters in the order they should be tried. */
export const FOOD_INTERPRETERS = Symbol('FOOD_INTERPRETERS');

/** How far a match may be from the estimate before it counts as a wrong food. */
const RELATIVE_TOLERANCE = 0.35;
const ABSOLUTE_TOLERANCE = 15;

@Injectable()
export class NutritionService {
  private readonly logger = new Logger(NutritionService.name);

  constructor(
    @Inject(FOOD_INTERPRETERS)
    private readonly interpreters: readonly FoodInterpreter[],
    @Inject(CalorieDatabase) private readonly database: CalorieDatabase,
  ) {}

  async interpret(text: string): Promise<Ingredient[]> {
    const foods = await this.readFoods(text);
    return Promise.all(foods.map((food) => this.toIngredient(food)));
  }

  private async readFoods(text: string): Promise<InterpretedFood[]> {
    for (const interpreter of this.interpreters) {
      try {
        return await interpreter.interpret(text);
      } catch (error) {
        this.logger.warn(
          `${interpreter.constructor.name} failed: ${String(error)}`,
        );
      }
    }
    throw new BadGatewayException('Could not read that. Please try again');
  }

  private async toIngredient(food: InterpretedFood): Promise<Ingredient> {
    const { name, quantity, unit, grams } = food;
    const { perHundred, source } = await this.caloriesFor(food);
    if (grams === null || perHundred === null) {
      return { name, quantity, unit, calories: null, calorieSource: 'unknown' };
    }
    return {
      name,
      quantity,
      unit,
      calories: Math.round((perHundred * grams) / 100),
      calorieSource: source,
    };
  }

  private async caloriesFor(
    food: InterpretedFood,
  ): Promise<{ perHundred: number | null; source: CalorieSource }> {
    const estimate = food.estimatedCaloriesPer100g;
    const match = (await this.search(food.searchTerm)).find((candidate) =>
      isPlausible(candidate, estimate),
    );
    return match
      ? { perHundred: match.caloriesPer100g, source: 'usda' }
      : { perHundred: estimate, source: 'estimate' };
  }

  private async search(term: string): Promise<CalorieMatch[]> {
    try {
      return await this.database.search(term);
    } catch (error) {
      this.logger.warn(`Calorie lookup failed: ${String(error)}`);
      return [];
    }
  }
}

function isPlausible(match: CalorieMatch, estimate: number | null): boolean {
  if (estimate === null) return true;
  const difference = Math.abs(match.caloriesPer100g - estimate);
  return (
    difference <= Math.max(estimate * RELATIVE_TOLERANCE, ABSOLUTE_TOLERANCE)
  );
}
