import { Inject, Injectable } from '@nestjs/common';
import { and, eq } from 'drizzle-orm';
import { DATABASE, type Database } from '../database/database.js';
import { weeklyEmail } from '../database/schema.js';
import { WeeklyEmailRepository } from './weekly-email.repository.js';

@Injectable()
export class DrizzleWeeklyEmailRepository extends WeeklyEmailRepository {
  constructor(@Inject(DATABASE) private readonly db: Database) {
    super();
  }

  async claim(userId: string, weekStart: string): Promise<boolean> {
    const claimed = await this.db
      .insert(weeklyEmail)
      .values({ userId, weekStart })
      .onConflictDoNothing()
      .returning();
    return claimed.length > 0;
  }

  async release(userId: string, weekStart: string): Promise<void> {
    await this.db
      .delete(weeklyEmail)
      .where(
        and(
          eq(weeklyEmail.userId, userId),
          eq(weeklyEmail.weekStart, weekStart),
        ),
      );
  }
}
