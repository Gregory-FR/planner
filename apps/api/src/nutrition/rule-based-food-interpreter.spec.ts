import { RuleBasedFoodInterpreter } from './rule-based-food-interpreter.js';

describe('RuleBasedFoodInterpreter', () => {
  const parse = (text: string) =>
    new RuleBasedFoodInterpreter().interpret(text);

  it('reads one food per line or comma', async () => {
    const foods = await parse(
      '200g chicken breast\n1 1/2 cups of Rice, 3 eggs',
    );
    expect(foods).toMatchObject([
      { name: 'chicken breast', quantity: 200, unit: 'g', grams: 200 },
      { name: 'rice', quantity: 1.5, unit: 'cup', grams: null },
      { name: 'eggs', quantity: 3, unit: 'piece', grams: null },
    ]);
  });

  it('understands unit spellings, fractions and trailing amounts', async () => {
    expect(
      await parse('½ pound beef\n2 fl oz cream\nflour 500 grams'),
    ).toMatchObject([
      { name: 'beef', quantity: 0.5, unit: 'lb' },
      { name: 'cream', quantity: 2, unit: 'fl oz' },
      { name: 'flour', quantity: 500, unit: 'g' },
    ]);
  });

  it('assumes one when there is no amount', async () => {
    expect(await parse('banana')).toMatchObject([
      { name: 'banana', quantity: 1, unit: 'piece' },
    ]);
  });

  it('keeps decimal commas together and ignores blank lines', async () => {
    expect(await parse('1,5 kg potatoes\n\n , \n')).toMatchObject([
      { name: 'potatoes', quantity: 1.5, unit: 'kg', grams: 1500 },
    ]);
  });
});
