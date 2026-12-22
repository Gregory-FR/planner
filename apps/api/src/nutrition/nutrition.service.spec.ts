import { CalorieDatabase, type CalorieMatch } from './calorie-database.js';
import { FoodInterpreter, type InterpretedFood } from './food-interpreter.js';
import { NutritionService } from './nutrition.service.js';

const rice: InterpretedFood = {
  name: 'rice',
  quantity: 200,
  unit: 'g',
  grams: 200,
  searchTerm: 'rice white cooked',
  estimatedCaloriesPer100g: 130,
};

function serviceWith(
  interpret: FoodInterpreter['interpret'],
  search: CalorieDatabase['search'],
  fallback: FoodInterpreter['interpret'] = () => Promise.resolve([]),
) {
  return new NutritionService(
    [
      { interpret } as FoodInterpreter,
      { interpret: fallback } as FoodInterpreter,
    ],
    { search } as CalorieDatabase,
  );
}
const found =
  (...matches: CalorieMatch[]) =>
  () =>
    Promise.resolve(matches);
const one = (food: InterpretedFood) => () => Promise.resolve([food]);

describe('NutritionService', () => {
  it('uses the database figure for the weight', async () => {
    const service = serviceWith(
      one(rice),
      found({ description: 'Rice, cooked', caloriesPer100g: 128 }),
    );
    expect(await service.interpret('200g rice')).toEqual([
      {
        name: 'rice',
        quantity: 200,
        unit: 'g',
        calories: 256,
        calorieSource: 'usda',
      },
    ]);
  });

  it('skips matches that are clearly a different food', async () => {
    // Dry rice and rice crackers come first, but are far from the estimate.
    const service = serviceWith(
      one(rice),
      found(
        { description: 'Rice crackers', caloriesPer100g: 416 },
        { description: 'Rice, cooked', caloriesPer100g: 130 },
      ),
    );
    expect((await service.interpret('x'))[0]).toMatchObject({ calories: 260 });
  });

  it('falls back to the estimate when nothing fits or the database is down', async () => {
    const noFit = serviceWith(
      one(rice),
      found({ description: 'Rice crackers', caloriesPer100g: 416 }),
    );
    const down = serviceWith(one(rice), () =>
      Promise.reject(new Error('down')),
    );
    for (const service of [noFit, down]) {
      expect((await service.interpret('x'))[0]).toMatchObject({
        calories: 260,
        calorieSource: 'estimate',
      });
    }
  });

  it('accepts small absolute differences for very low calorie foods', async () => {
    const service = serviceWith(
      one({ ...rice, estimatedCaloriesPer100g: 0 }),
      found({ description: 'Tea', caloriesPer100g: 1 }),
    );
    expect((await service.interpret('x'))[0]).toMatchObject({
      calories: 2,
      calorieSource: 'usda',
    });
  });

  it('leaves calories unknown when the weight is unknown', async () => {
    const service = serviceWith(
      one({ ...rice, grams: null }),
      found({ description: 'Rice', caloriesPer100g: 130 }),
    );
    expect((await service.interpret('x'))[0]).toMatchObject({
      calories: null,
      calorieSource: 'unknown',
    });
  });

  it('uses the next interpreter when the first one fails', async () => {
    const service = serviceWith(
      () => Promise.reject(new Error('quota used up')),
      found({ description: 'Rice', caloriesPer100g: 130 }),
      one({ ...rice, estimatedCaloriesPer100g: null }),
    );
    expect((await service.interpret('x'))[0]).toMatchObject({ calories: 260 });
  });
});
