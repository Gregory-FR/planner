import { describe, expect, it } from 'vitest';
import {
  formatQuantity,
  hasUnknownCalories,
  scaleIngredient,
  totalCalories,
  type Ingredient,
} from './ingredient.js';
import { dimensionOf, toBaseQuantity } from './unit.js';

const rice: Ingredient = {
  name: 'rice',
  quantity: 200,
  unit: 'g',
  calories: 720,
  calorieSource: 'usda',
};
const mystery: Ingredient = { ...rice, calories: null, calorieSource: 'unknown' };

describe('ingredients', () => {
  it('adds up known calories and flags unknown ones', () => {
    expect(totalCalories([rice, mystery])).toBe(720);
    expect(hasUnknownCalories([rice])).toBe(false);
    expect(hasUnknownCalories([rice, mystery])).toBe(true);
  });

  it('scales amount and calories together', () => {
    expect(scaleIngredient(rice, 0.5)).toMatchObject({
      quantity: 100,
      calories: 360,
    });
    expect(scaleIngredient(mystery, 2).calories).toBeNull();
  });

  it('formats quantities for people', () => {
    expect(formatQuantity(2, 'cup')).toBe('2 cups');
    expect(formatQuantity(1, 'cup')).toBe('1 cup');
    expect(formatQuantity(3, 'piece')).toBe('3');
    expect(formatQuantity(1.333, 'lb')).toBe('1.33 lb');
    expect(formatQuantity(0.001, 'g')).toBe('<0.01 g');
  });
});

describe('units', () => {
  it('converts within a dimension', () => {
    expect(toBaseQuantity(2, 'lb')).toBeCloseTo(907.18, 1);
    expect(toBaseQuantity(1, 'cup')).toBeCloseTo(236.6, 1);
    expect(toBaseQuantity(3, 'can')).toBe(3);
    expect(dimensionOf('tbsp')).toBe('volume');
    expect(dimensionOf('clove')).toBe('count');
  });
});
