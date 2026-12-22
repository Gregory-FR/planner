import { Inject, Injectable } from '@nestjs/common';
import type { Household, HouseholdSettings } from '@planner/shared';
import { and, eq, gt, isNull } from 'drizzle-orm';
import { DATABASE, type Database } from '../database/database.js';
import {
  household,
  householdMember,
  invitation,
  meal,
  plannedMeal,
  user,
} from '../database/schema.js';
import {
  HouseholdsRepository,
  type NewInvitation,
  type PendingInvitation,
} from './households.repository.js';

@Injectable()
export class DrizzleHouseholdsRepository extends HouseholdsRepository {
  constructor(@Inject(DATABASE) private readonly db: Database) {
    super();
  }

  async ensureForUser(userId: string): Promise<string> {
    const existing = await this.householdIdOf(this.db, userId);
    if (existing) return existing;

    return this.db.transaction(async (tx) => {
      // Locking the user keeps two first requests from making two households.
      await tx.select().from(user).where(eq(user.id, userId)).for('update');
      const current = await this.householdIdOf(tx, userId);
      if (current) return current;
      const [created] = await tx.insert(household).values({}).returning();
      await tx
        .insert(householdMember)
        .values({ userId, householdId: created!.id });
      return created!.id;
    });
  }

  async findById(id: string): Promise<Household> {
    const [found] = await this.load(id);
    if (!found) throw new Error(`Household ${id} does not exist`);
    return found;
  }

  findAll(): Promise<Household[]> {
    return this.load();
  }

  async updateSettings(id: string, settings: HouseholdSettings): Promise<void> {
    if (Object.keys(settings).length === 0) return;
    await this.db.update(household).set(settings).where(eq(household.id, id));
  }

  async createInvitation(values: NewInvitation): Promise<void> {
    await this.db.insert(invitation).values(values);
  }

  async findPendingInvitation(
    tokenHash: string,
    now: Date,
  ): Promise<PendingInvitation | null> {
    const [found] = await this.db
      .select({
        id: invitation.id,
        householdId: invitation.householdId,
        email: invitation.email,
        invitedBy: user.name,
      })
      .from(invitation)
      .innerJoin(user, eq(user.id, invitation.invitedByUserId))
      .where(
        and(
          eq(invitation.tokenHash, tokenHash),
          isNull(invitation.acceptedAt),
          gt(invitation.expiresAt, now),
        ),
      );
    return found ?? null;
  }

  async hasPendingInvitation(email: string, now: Date): Promise<boolean> {
    const found = await this.db
      .select({ id: invitation.id })
      .from(invitation)
      .where(
        and(
          eq(invitation.email, email.toLowerCase()),
          isNull(invitation.acceptedAt),
          gt(invitation.expiresAt, now),
        ),
      )
      .limit(1);
    return found.length > 0;
  }

  async acceptInvitation(
    pending: PendingInvitation,
    userId: string,
    now: Date,
  ): Promise<boolean> {
    const previousId = await this.ensureForUser(userId);
    return this.db.transaction(async (tx) => {
      const used = await tx
        .update(invitation)
        .set({ acceptedAt: now })
        .where(
          and(eq(invitation.id, pending.id), isNull(invitation.acceptedAt)),
        )
        .returning();
      if (used.length === 0) return false;
      if (previousId === pending.householdId) return true;

      await tx
        .update(householdMember)
        .set({ householdId: pending.householdId })
        .where(eq(householdMember.userId, userId));

      const remaining = await tx
        .select()
        .from(householdMember)
        .where(eq(householdMember.householdId, previousId));
      if (remaining.length === 0) {
        const moved = { householdId: pending.householdId };
        await tx
          .update(meal)
          .set(moved)
          .where(eq(meal.householdId, previousId));
        await tx
          .update(plannedMeal)
          .set(moved)
          .where(eq(plannedMeal.householdId, previousId));
        await tx.delete(household).where(eq(household.id, previousId));
      }
      return true;
    });
  }

  private async householdIdOf(
    db: Database,
    userId: string,
  ): Promise<string | undefined> {
    const [member] = await db
      .select()
      .from(householdMember)
      .where(eq(householdMember.userId, userId));
    return member?.householdId;
  }

  private async load(id?: string): Promise<Household[]> {
    const rows = await this.db
      .select({
        household,
        member: { id: user.id, name: user.name, email: user.email },
      })
      .from(household)
      .innerJoin(householdMember, eq(householdMember.householdId, household.id))
      .innerJoin(user, eq(user.id, householdMember.userId))
      .where(id ? eq(household.id, id) : undefined)
      .orderBy(user.createdAt);

    const byId = new Map<string, Household>();
    for (const row of rows) {
      const { createdAt: _, ...settings } = row.household;
      const entry = byId.get(settings.id) ?? { ...settings, members: [] };
      entry.members.push(row.member);
      byId.set(settings.id, entry);
    }
    return [...byId.values()];
  }
}
