import {
  dimensionOf,
  toBaseQuantity,
  type Dimension,
  type Ingredient,
  type ShoppingAmount,
  type ShoppingItem,
  type Unit,
} from '@planner/shared';

/** Adds up ingredients across meals into one line per food. */
export function buildShoppingItems(
  ingredients: readonly Ingredient[],
): ShoppingItem[] {
  const byName = Map.groupBy(ingredients, (item) =>
    item.name.trim().toLowerCase(),
  );
  return [...byName]
    .map(([name, items]) => ({ name, amounts: addAmounts(items) }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

function addAmounts(items: readonly ShoppingAmount[]): ShoppingAmount[] {
  // Counted units can only be added to themselves; the rest share a dimension.
  const groups = Map.groupBy(items, ({ unit }): Dimension | Unit => {
    const dimension = dimensionOf(unit);
    return dimension === 'count' ? unit : dimension;
  });
  return [...groups.values()].map(addGroup);
}

function addGroup(group: readonly ShoppingAmount[]): ShoppingAmount {
  const { unit } = group[0]!;
  if (group.every((item) => item.unit === unit)) {
    return { unit, quantity: group.reduce((sum, i) => sum + i.quantity, 0) };
  }
  const base = group.reduce(
    (sum, item) => sum + toBaseQuantity(item.quantity, item.unit),
    0,
  );
  const [small, large]: [Unit, Unit] =
    dimensionOf(unit) === 'mass' ? ['g', 'kg'] : ['ml', 'l'];
  return base >= 1000
    ? { quantity: base / 1000, unit: large }
    : { quantity: base, unit: small };
}
