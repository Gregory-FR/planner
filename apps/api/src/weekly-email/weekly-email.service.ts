import { Inject, Injectable, Logger } from '@nestjs/common';
import type { Household, HouseholdMember, ShoppingList } from '@planner/shared';
import { HouseholdsRepository } from '../households/households.repository.js';
import { ShoppingListService } from '../shopping-list/shopping-list.service.js';
import { dueWeekStart } from './due-week.js';
import { WeeklyEmailRepository } from './weekly-email.repository.js';

@Injectable()
export class WeeklyEmailService {
  private readonly logger = new Logger(WeeklyEmailService.name);

  constructor(
    @Inject(HouseholdsRepository)
    private readonly households: HouseholdsRepository,
    @Inject(ShoppingListService)
    private readonly shoppingList: ShoppingListService,
    @Inject(WeeklyEmailRepository)
    private readonly sent: WeeklyEmailRepository,
  ) {}

  /** Safe to call as often as you like: each person gets a week's email once. */
  async sendDue(now: Date): Promise<void> {
    for (const household of await this.households.findAll()) {
      const weekStart = dueWeekStart(household, now);
      if (weekStart) await this.sendToHousehold(household, weekStart);
    }
  }

  private async sendToHousehold(
    household: Household,
    weekStart: string,
  ): Promise<void> {
    const list = await this.shoppingList.forWeek(household.id, weekStart);
    if (list.items.length === 0) return;
    for (const member of household.members) {
      await this.sendToMember(member, list);
    }
  }

  private async sendToMember(
    member: HouseholdMember,
    list: ShoppingList,
  ): Promise<void> {
    if (!(await this.sent.claim(member.id, list.from))) return;
    try {
      await this.shoppingList.email(list, member);
    } catch (error) {
      this.logger.error('Could not send a weekly shopping list', error);
      await this.sent.release(member.id, list.from);
    }
  }
}
