import type { Ingredient } from '@planner/shared';
import { sql } from 'drizzle-orm';
import {
  check,
  date,
  doublePrecision,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';
import { household } from './household.schema.js';

export const meal = pgTable(
  'meal',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    householdId: uuid('household_id')
      .notNull()
      .references(() => household.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    portions: integer('portions').notNull(),
    ingredients: jsonb('ingredients').$type<Ingredient[]>().notNull(),
    /** Deleted meals stay, because the calendar still refers to them. */
    archivedAt: timestamp('archived_at', { withTimezone: true }),
  },
  (table) => [index('meal_household_id_idx').on(table.householdId)],
);

/** Either points at a saved meal or carries its own name and ingredients. */
export const plannedMeal = pgTable(
  'planned_meal',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    householdId: uuid('household_id')
      .notNull()
      .references(() => household.id, { onDelete: 'cascade' }),
    date: date('date', { mode: 'string' }).notNull(),
    portions: doublePrecision('portions').notNull(),
    mealId: uuid('meal_id').references(() => meal.id, { onDelete: 'cascade' }),
    name: text('name'),
    ingredients: jsonb('ingredients').$type<Ingredient[]>(),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index('planned_meal_household_id_date_idx').on(
      table.householdId,
      table.date,
    ),
    check(
      'planned_meal_saved_or_manual',
      sql`(${table.mealId} is not null and ${table.name} is null and ${table.ingredients} is null)
        or (${table.mealId} is null and ${table.name} is not null and ${table.ingredients} is not null)`,
    ),
  ],
);
