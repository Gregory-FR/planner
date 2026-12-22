import type { Household, HouseholdSettings } from '@planner/shared';

export interface PendingInvitation {
  id: string;
  householdId: string;
  email: string;
  invitedBy: string;
}

export interface NewInvitation {
  householdId: string;
  email: string;
  tokenHash: string;
  invitedByUserId: string;
  expiresAt: Date;
}

/** Household storage. Also serves as the injection token. */
export abstract class HouseholdsRepository {
  /** Returns the user's household id, creating a household if they have none. */
  abstract ensureForUser(userId: string): Promise<string>;
  abstract findById(id: string): Promise<Household>;
  abstract findAll(): Promise<Household[]>;
  abstract updateSettings(
    id: string,
    settings: HouseholdSettings,
  ): Promise<void>;
  abstract createInvitation(invitation: NewInvitation): Promise<void>;
  abstract findPendingInvitation(
    tokenHash: string,
    now: Date,
  ): Promise<PendingInvitation | null>;
  abstract hasPendingInvitation(email: string, now: Date): Promise<boolean>;
  /**
   * Moves the user into the inviting household and uses up the invitation.
   * If that leaves their old household empty, its data moves too.
   * Returns false if the invitation was already used.
   */
  abstract acceptInvitation(
    invitation: PendingInvitation,
    userId: string,
    now: Date,
  ): Promise<boolean>;
}
