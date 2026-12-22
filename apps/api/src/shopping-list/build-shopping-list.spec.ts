import type { Ingredient, Unit } from '@planner/shared';
import { buildShoppingItems } from './build-shopping-list.js';

const item = (name: string, quantity: number, unit: Unit): Ingredient => ({
  name,
  quantity,
  unit,
  calories: null,
  calorieSource: 'unknown',
});

describe('buildShoppingItems', () => {
  it('adds the same ingredient across meals, whatever its capitals', () => {
    expect(
      buildShoppingItems([item('Rice', 200, 'g'), item(' rice', 300, 'g')]),
    ).toEqual([{ name: 'rice', amounts: [{ quantity: 500, unit: 'g' }] }]);
  });

  it('keeps the unit people used when it is the only one', () => {
    expect(
      buildShoppingItems([item('milk', 1, 'cup'), item('milk', 2, 'cup')]),
    ).toEqual([{ name: 'milk', amounts: [{ quantity: 3, unit: 'cup' }] }]);
  });

  it('converts mixed weights and mixed volumes to one total', () => {
    const [beef, milk] = buildShoppingItems([
      item('beef', 1, 'lb'),
      item('beef', 600, 'g'),
      item('milk', 1, 'l'),
      item('milk', 1, 'cup'),
    ]);
    expect(beef!.amounts).toHaveLength(1);
    expect(beef!.amounts[0]!.unit).toBe('kg');
    expect(beef!.amounts[0]!.quantity).toBeCloseTo(1.054, 2);
    expect(milk!.amounts[0]).toMatchObject({ unit: 'l' });
  });

  it('lists amounts that cannot be added side by side', () => {
    expect(
      buildShoppingItems([
        item('onion', 2, 'piece'),
        item('onion', 100, 'g'),
        item('onion', 1, 'piece'),
      ])[0]!.amounts,
    ).toEqual([
      { quantity: 3, unit: 'piece' },
      { quantity: 100, unit: 'g' },
    ]);
  });

  it('sorts by name', () => {
    expect(
      buildShoppingItems([
        item('zucchini', 1, 'piece'),
        item('apple', 1, 'piece'),
      ]).map((i) => i.name),
    ).toEqual(['apple', 'zucchini']);
  });
});
