import {
  index,
  pgTable,
  smallint,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';
import { user } from './auth.schema.js';

export const household = pgTable('household', {
  id: uuid('id').primaryKey().defaultRandom(),
  timeZone: text('time_zone'),
  emailWeekday: smallint('email_weekday').notNull().default(6),
  emailHour: smallint('email_hour').notNull().default(9),
  createdAt: timestamp('created_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
});

/** Keyed by user, so a person is always in exactly one household. */
export const householdMember = pgTable(
  'household_member',
  {
    userId: text('user_id')
      .primaryKey()
      .references(() => user.id, { onDelete: 'cascade' }),
    householdId: uuid('household_id')
      .notNull()
      .references(() => household.id, { onDelete: 'cascade' }),
  },
  (table) => [index('household_member_household_id_idx').on(table.householdId)],
);

export const invitation = pgTable('invitation', {
  id: uuid('id').primaryKey().defaultRandom(),
  householdId: uuid('household_id')
    .notNull()
    .references(() => household.id, { onDelete: 'cascade' }),
  email: text('email').notNull(),
  /** Hash of the secret in the invitation link, never the secret itself. */
  tokenHash: text('token_hash').notNull().unique(),
  invitedByUserId: text('invited_by_user_id')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  acceptedAt: timestamp('accepted_at', { withTimezone: true }),
});
