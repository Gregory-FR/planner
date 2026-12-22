import { z } from 'zod';

export const UNITS = [
  'g', 'kg', 'oz', 'lb',
  'ml', 'l', 'tsp', 'tbsp', 'fl oz', 'cup',
  'piece', 'slice', 'clove', 'can', 'package', 'pinch',
] as const;
export const unitSchema = z.enum(UNITS);
export type Unit = z.infer<typeof unitSchema>;

export type Dimension = 'mass' | 'volume' | 'count';

const GRAMS: Partial<Record<Unit, number>> = {
  g: 1,
  kg: 1000,
  oz: 28.3495,
  lb: 453.592,
};
const MILLILITRES: Partial<Record<Unit, number>> = {
  ml: 1,
  l: 1000,
  tsp: 4.92892,
  tbsp: 14.7868,
  'fl oz': 29.5735,
  cup: 236.588,
};

export function dimensionOf(unit: Unit): Dimension {
  if (unit in GRAMS) return 'mass';
  if (unit in MILLILITRES) return 'volume';
  return 'count';
}

/** Converts to grams or millilitres; count units have no base and stay as is. */
export function toBaseQuantity(quantity: number, unit: Unit): number {
  return quantity * (GRAMS[unit] ?? MILLILITRES[unit] ?? 1);
}
