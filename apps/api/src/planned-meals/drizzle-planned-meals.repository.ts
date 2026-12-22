import { Inject, Injectable } from '@nestjs/common';
import type { DateRange, PlannedMealInput } from '@planner/shared';
import { and, asc, between, eq } from 'drizzle-orm';
import { DATABASE, type Database } from '../database/database.js';
import { meal, plannedMeal } from '../database/schema.js';
import {
  PlannedMealsRepository,
  type StoredPlannedMeal,
} from './planned-meals.repository.js';

@Injectable()
export class DrizzlePlannedMealsRepository extends PlannedMealsRepository {
  constructor(@Inject(DATABASE) private readonly db: Database) {
    super();
  }

  async findInRange(
    householdId: string,
    { from, to }: DateRange,
  ): Promise<StoredPlannedMeal[]> {
    const rows = await this.db
      .select({ planned: plannedMeal, saved: meal })
      .from(plannedMeal)
      .leftJoin(meal, eq(meal.id, plannedMeal.mealId))
      .where(
        and(
          eq(plannedMeal.householdId, householdId),
          between(plannedMeal.date, from, to),
        ),
      )
      .orderBy(asc(plannedMeal.date), asc(plannedMeal.createdAt));

    return rows.map(({ planned, saved }) => ({
      id: planned.id,
      date: planned.date,
      mealId: planned.mealId,
      portions: planned.portions,
      name: saved?.name ?? planned.name ?? '',
      ingredients: saved?.ingredients ?? planned.ingredients ?? [],
      basePortions: saved?.portions ?? planned.portions,
    }));
  }

  async create(householdId: string, input: PlannedMealInput): Promise<string> {
    const { kind: _, ...values } = input;
    const [created] = await this.db
      .insert(plannedMeal)
      .values({ householdId, ...values })
      .returning({ id: plannedMeal.id });
    return created!.id;
  }

  async remove(householdId: string, id: string): Promise<boolean> {
    const removed = await this.db
      .delete(plannedMeal)
      .where(
        and(eq(plannedMeal.householdId, householdId), eq(plannedMeal.id, id)),
      )
      .returning({ id: plannedMeal.id });
    return removed.length > 0;
  }
}
