import { z } from 'zod';
import { CalorieDatabase, type CalorieMatch } from './calorie-database.js';

const API = 'https://api.nal.usda.gov/fdc/v1/foods/search';
const TIMEOUT_MS = 10_000;
/** Energy, then the two Atwater figures some newer entries have instead. */
const ENERGY_NUTRIENT_IDS = [1008, 2047, 2048];

const replySchema = z.object({
  foods: z.array(
    z.object({
      description: z.string(),
      foodNutrients: z
        .array(
          z.object({
            nutrientId: z.number().optional(),
            unitName: z.string().optional(),
            value: z.number().optional(),
          }),
        )
        .default([]),
    }),
  ),
});
type FoundFood = z.infer<typeof replySchema>['foods'][number];

/** USDA FoodData Central: free and public domain. */
export class UsdaCalorieDatabase extends CalorieDatabase {
  constructor(
    private readonly apiKey: string,
    private readonly fetchFn: typeof fetch = fetch,
  ) {
    super();
  }

  async search(term: string): Promise<CalorieMatch[]> {
    const response = await this.fetchFn(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Api-Key': this.apiKey },
      // These two sets are generic foods with values per 100 g.
      body: JSON.stringify({
        query: term,
        dataType: ['Foundation', 'SR Legacy'],
        pageSize: 15,
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) throw new Error(`USDA answered ${response.status}`);

    return replySchema.parse(await response.json()).foods.flatMap((food) => {
      const caloriesPer100g = energyOf(food);
      return caloriesPer100g === undefined
        ? []
        : [{ description: food.description, caloriesPer100g }];
    });
  }
}

function energyOf({ foodNutrients }: FoundFood): number | undefined {
  for (const id of ENERGY_NUTRIENT_IDS) {
    const match = foodNutrients.find(
      (n) => n.nutrientId === id && n.unitName?.toUpperCase() === 'KCAL',
    );
    if (match?.value !== undefined) return match.value;
  }
  return undefined;
}
