import { Inject, Injectable, Logger, NotFoundException } from '@nestjs/common';
import type {
  CreatedInvitation,
  Household,
  HouseholdSettings,
  InvitationDetails,
} from '@planner/shared';
import { createHash, randomBytes } from 'node:crypto';
import { AppConfig } from '../config/app-config.js';
import { escapeHtml } from '../mail/escape-html.js';
import { Mailer } from '../mail/mailer.js';
import {
  HouseholdsRepository,
  type PendingInvitation,
} from './households.repository.js';

const INVITATION_DAYS = 14;

@Injectable()
export class HouseholdsService {
  private readonly logger = new Logger(HouseholdsService.name);

  constructor(
    @Inject(HouseholdsRepository)
    private readonly households: HouseholdsRepository,
    @Inject(Mailer) private readonly mailer: Mailer,
    @Inject(AppConfig) private readonly config: AppConfig,
  ) {}

  ensureForUser(userId: string): Promise<string> {
    return this.households.ensureForUser(userId);
  }

  get(id: string): Promise<Household> {
    return this.households.findById(id);
  }

  async updateSettings(
    id: string,
    settings: HouseholdSettings,
  ): Promise<Household> {
    await this.households.updateSettings(id, settings);
    return this.households.findById(id);
  }

  async invite(
    inviter: { userId: string; name: string; householdId: string },
    email: string,
  ): Promise<CreatedInvitation> {
    const token = randomBytes(32).toString('base64url');
    await this.households.createInvitation({
      householdId: inviter.householdId,
      email,
      tokenHash: hashToken(token),
      invitedByUserId: inviter.userId,
      expiresAt: new Date(Date.now() + INVITATION_DAYS * 86_400_000),
    });
    const url = `${this.config.env.APP_URL}/invite/${token}`;
    return {
      email,
      url,
      emailed: await this.sendInvitation(inviter.name, email, url),
    };
  }

  async describeInvitation(token: string): Promise<InvitationDetails> {
    const { email, invitedBy } = await this.requirePending(token);
    return { email, invitedBy };
  }

  async acceptInvitation(token: string, userId: string): Promise<void> {
    const pending = await this.requirePending(token);
    const accepted = await this.households.acceptInvitation(
      pending,
      userId,
      new Date(),
    );
    if (!accepted) throw invitationNotFound();
  }

  /** Only people on the sign-up list or with an open invitation may register. */
  async mayRegister(email: string): Promise<boolean> {
    return (
      this.config.allowsSignup(email) ||
      this.households.hasPendingInvitation(email, new Date())
    );
  }

  private async requirePending(token: string): Promise<PendingInvitation> {
    const pending = await this.households.findPendingInvitation(
      hashToken(token),
      new Date(),
    );
    if (!pending) throw invitationNotFound();
    return pending;
  }

  /** A mail failure is not fatal: the inviter can still share the link. */
  private async sendInvitation(
    inviter: string,
    email: string,
    url: string,
  ): Promise<boolean> {
    try {
      await this.mailer.send({
        to: email,
        subject: `${inviter} invited you to their meal calendar`,
        text: `${inviter} wants to share their meal calendar with you.\n\nJoin here: ${url}\n\nThe link works for ${INVITATION_DAYS} days.`,
        html: `<p>${escapeHtml(inviter)} wants to share their meal calendar with you.</p><p><a href="${escapeHtml(url)}">Join the calendar</a></p><p>The link works for ${INVITATION_DAYS} days.</p>`,
      });
      return this.mailer.delivers;
    } catch (error) {
      this.logger.error('Could not send an invitation email', error);
      return false;
    }
  }
}

function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

function invitationNotFound(): NotFoundException {
  return new NotFoundException(
    'This invitation has expired or was already used',
  );
}
