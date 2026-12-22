import { z } from 'zod';

function isTimeZone(value: string): boolean {
  try {
    new Intl.DateTimeFormat('en', { timeZone: value });
    return true;
  } catch {
    return false;
  }
}

export const householdSettingsSchema = z
  .object({
    timeZone: z.string().max(64).refine(isTimeZone, 'Unknown time zone'),
    emailWeekday: z.number().int().min(0).max(6),
    emailHour: z.number().int().min(0).max(23),
  })
  .partial();
export type HouseholdSettings = z.infer<typeof householdSettingsSchema>;

export interface HouseholdMember {
  id: string;
  name: string;
  email: string;
}

export interface Household {
  id: string;
  /** Null until a member's browser reports one. */
  timeZone: string | null;
  /** Day the shopping email goes out, where 0 is Sunday. */
  emailWeekday: number;
  emailHour: number;
  members: HouseholdMember[];
}

export const inviteSchema = z.object({
  email: z.email().trim().toLowerCase().max(254),
});
export type InviteInput = z.infer<typeof inviteSchema>;

export interface CreatedInvitation {
  email: string;
  url: string;
  emailed: boolean;
}

export interface InvitationDetails {
  email: string;
  invitedBy: string;
}
