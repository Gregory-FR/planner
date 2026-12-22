import { Inject, Injectable } from '@nestjs/common';
import type { MealInput } from '@planner/shared';
import { and, eq, isNull, sql } from 'drizzle-orm';
import { DATABASE, type Database } from '../database/database.js';
import { meal } from '../database/schema.js';
import { MealsRepository, type StoredMeal } from './meals.repository.js';

const columns = {
  id: meal.id,
  name: meal.name,
  portions: meal.portions,
  ingredients: meal.ingredients,
};

@Injectable()
export class DrizzleMealsRepository extends MealsRepository {
  constructor(@Inject(DATABASE) private readonly db: Database) {
    super();
  }

  findAll(householdId: string): Promise<StoredMeal[]> {
    return this.db
      .select(columns)
      .from(meal)
      .where(and(eq(meal.householdId, householdId), isNull(meal.archivedAt)))
      .orderBy(sql`lower(${meal.name})`);
  }

  async exists(householdId: string, id: string): Promise<boolean> {
    const found = await this.db
      .select({ id: meal.id })
      .from(meal)
      .where(active(householdId, id));
    return found.length > 0;
  }

  async create(householdId: string, input: MealInput): Promise<StoredMeal> {
    const [created] = await this.db
      .insert(meal)
      .values({ householdId, ...input })
      .returning(columns);
    return created!;
  }

  async update(
    householdId: string,
    id: string,
    input: MealInput,
  ): Promise<StoredMeal | null> {
    const [updated] = await this.db
      .update(meal)
      .set(input)
      .where(active(householdId, id))
      .returning(columns);
    return updated ?? null;
  }

  async archive(householdId: string, id: string): Promise<boolean> {
    const archived = await this.db
      .update(meal)
      .set({ archivedAt: new Date() })
      .where(active(householdId, id))
      .returning({ id: meal.id });
    return archived.length > 0;
  }
}

function active(householdId: string, id: string) {
  return and(
    eq(meal.householdId, householdId),
    eq(meal.id, id),
    isNull(meal.archivedAt),
  );
}
