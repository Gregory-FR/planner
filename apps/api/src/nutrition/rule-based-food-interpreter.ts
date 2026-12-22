import { dimensionOf, toBaseQuantity, type Unit } from '@planner/shared';
import { FoodInterpreter, type InterpretedFood } from './food-interpreter.js';

const UNIT_SPELLINGS: Record<Unit, string[]> = {
  g: ['g', 'gr', 'gram', 'grams'],
  kg: ['kg', 'kgs', 'kilo', 'kilos', 'kilogram', 'kilograms'],
  oz: ['oz', 'ounce', 'ounces'],
  lb: ['lb', 'lbs', 'pound', 'pounds'],
  ml: ['ml', 'millilitre', 'millilitres', 'milliliter', 'milliliters'],
  l: ['l', 'litre', 'litres', 'liter', 'liters'],
  tsp: ['tsp', 'teaspoon', 'teaspoons'],
  tbsp: ['tbsp', 'tablespoon', 'tablespoons'],
  'fl oz': ['fl oz', 'fluid ounce', 'fluid ounces'],
  cup: ['cup', 'cups'],
  piece: ['piece', 'pieces', 'pc', 'pcs'],
  slice: ['slice', 'slices'],
  clove: ['clove', 'cloves'],
  can: ['can', 'cans', 'tin', 'tins'],
  package: ['package', 'packages', 'pack', 'packs', 'packet', 'packets'],
  pinch: ['pinch', 'pinches'],
};
const UNIT_BY_SPELLING = new Map(
  (Object.entries(UNIT_SPELLINGS) as [Unit, string[]][]).flatMap(
    ([unit, spellings]) => spellings.map((s) => [s, unit] as const),
  ),
);
const FRACTIONS: Record<string, string> = {
  '½': '1/2',
  '⅓': '1/3',
  '⅔': '2/3',
  '¼': '1/4',
  '¾': '3/4',
};

// Longest first, so "fl oz" and "grams" win over "l" and "g".
const UNIT = [...UNIT_BY_SPELLING.keys()]
  .sort((a, b) => b.length - a.length)
  .join('|');
const NUMBER = String.raw`\d+\s+\d+/\d+|\d+/\d+|\d+(?:[.,]\d+)?`;
const AMOUNT_FIRST = new RegExp(
  `^(${NUMBER})\\s*(?:(${UNIT})\\b\\.?)?\\s*(?:of\\s+)?(.+)$`,
);
const AMOUNT_LAST = new RegExp(`^(.+?)\\s+(${NUMBER})\\s*(?:(${UNIT})\\.?)?$`);
/** Commas separate foods, except inside a number such as "1,5". */
const SEPARATOR = /\n|;|(?<!\d),|,(?!\d)/;

/** Needs no outside service. Used when the AI is unavailable or not set up. */
export class RuleBasedFoodInterpreter extends FoodInterpreter {
  interpret(text: string): Promise<InterpretedFood[]> {
    return Promise.resolve(
      text
        .split(SEPARATOR)
        .map((part) => part.trim().toLowerCase())
        .filter(Boolean)
        .map(parseFood),
    );
  }
}

function parseFood(text: string): InterpretedFood {
  const clean = text
    .replace(
      /(\d)?([½⅓⅔¼¾])/g,
      (_, whole: string | undefined, char: string) =>
        `${whole ? `${whole} ` : ''}${FRACTIONS[char]}`,
    )
    .replace(/^[-*•]\s*/, '');

  const first = AMOUNT_FIRST.exec(clean);
  if (first) return toFood(first[3]!, first[1], first[2]);
  const last = AMOUNT_LAST.exec(clean);
  if (last) return toFood(last[1]!, last[2], last[3]);
  return toFood(clean);
}

function toFood(
  rawName: string,
  amount = '1',
  spelling?: string,
): InterpretedFood {
  const name = rawName.trim().slice(0, 120);
  const unit = (spelling && UNIT_BY_SPELLING.get(spelling)) || 'piece';
  const quantity = parseNumber(amount) || 1;
  return {
    name,
    quantity,
    unit,
    grams: dimensionOf(unit) === 'mass' ? toBaseQuantity(quantity, unit) : null,
    searchTerm: name,
    estimatedCaloriesPer100g: null,
  };
}

function parseNumber(text: string): number {
  return text
    .replace(',', '.')
    .split(/\s+/)
    .reduce((sum, part) => {
      const [top, bottom] = part.split('/').map(Number);
      return sum + (bottom === undefined ? top! : bottom ? top! / bottom : 0);
    }, 0);
}
