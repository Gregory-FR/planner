import { z } from 'zod';
import { calendarDateSchema } from './calendar-date.js';
import type { Unit } from './unit.js';

export const shoppingListQuerySchema = z.object({ from: calendarDateSchema });
export type ShoppingListQuery = z.infer<typeof shoppingListQuerySchema>;

export interface ShoppingAmount {
  quantity: number;
  unit: Unit;
}

export interface ShoppingItem {
  name: string;
  /** More than one when amounts can't be added, such as grams and cups. */
  amounts: ShoppingAmount[];
}

export interface ShoppingList {
  from: string;
  to: string;
  items: ShoppingItem[];
}
