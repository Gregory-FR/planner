import { date, pgTable, primaryKey, text } from 'drizzle-orm/pg-core';
import { user } from './auth.schema.js';

/** Which weekly emails went out, so nobody gets the same one twice. */
export const weeklyEmail = pgTable(
  'weekly_email',
  {
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    weekStart: date('week_start', { mode: 'string' }).notNull(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.weekStart] })],
);
