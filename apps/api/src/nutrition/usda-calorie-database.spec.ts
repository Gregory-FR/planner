import { UsdaCalorieDatabase } from './usda-calorie-database.js';

const energy = (nutrientId: number, unitName: string, value: number) => ({
  nutrientId,
  unitName,
  value,
});

describe('UsdaCalorieDatabase', () => {
  it('reads kilocalories, never kilojoules, and skips foods without energy', async () => {
    const fetchFn = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(
        JSON.stringify({
          foods: [
            {
              description: 'A',
              foodNutrients: [
                energy(1062, 'kJ', 500),
                energy(1008, 'KCAL', 120),
              ],
            },
            { description: 'B', foodNutrients: [energy(2047, 'KCAL', 99)] },
            { description: 'C', foodNutrients: [energy(1003, 'G', 3)] },
          ],
        }),
      ),
    );
    expect(await new UsdaCalorieDatabase('key', fetchFn).search('egg')).toEqual(
      [
        { description: 'A', caloriesPer100g: 120 },
        { description: 'B', caloriesPer100g: 99 },
      ],
    );
  });

  it('reports a failed request', async () => {
    const fetchFn = vi
      .fn<typeof fetch>()
      .mockResolvedValue(new Response('no', { status: 429 }));
    await expect(
      new UsdaCalorieDatabase('key', fetchFn).search('egg'),
    ).rejects.toThrow(/429/);
  });
});
