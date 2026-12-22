import {
  Body,
  Controller,
  Get,
  Inject,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import {
  householdSettingsSchema,
  inviteSchema,
  type CreatedInvitation,
  type Household,
  type HouseholdSettings,
  type InvitationDetails,
  type InviteInput,
} from '@planner/shared';
import {
  CurrentMember,
  type Member,
} from '../auth/current-member.decorator.js';
import { Public } from '../auth/public.decorator.js';
import { HouseholdsService } from './households.service.js';

@Controller()
export class HouseholdsController {
  constructor(
    @Inject(HouseholdsService) private readonly households: HouseholdsService,
  ) {}

  @Get('household')
  get(@CurrentMember() member: Member): Promise<Household> {
    return this.households.get(member.householdId);
  }

  @Patch('household')
  update(
    @CurrentMember() member: Member,
    @Body({ schema: householdSettingsSchema }) settings: HouseholdSettings,
  ): Promise<Household> {
    return this.households.updateSettings(member.householdId, settings);
  }

  @Post('invitations')
  invite(
    @CurrentMember() member: Member,
    @Body({ schema: inviteSchema }) { email }: InviteInput,
  ): Promise<CreatedInvitation> {
    return this.households.invite(member, email);
  }

  @Public()
  @Get('invitations/:token')
  describe(@Param('token') token: string): Promise<InvitationDetails> {
    return this.households.describeInvitation(token);
  }

  @Post('invitations/:token/accept')
  async accept(
    @CurrentMember() member: Member,
    @Param('token') token: string,
  ): Promise<{ accepted: true }> {
    await this.households.acceptInvitation(token, member.userId);
    return { accepted: true };
  }
}
