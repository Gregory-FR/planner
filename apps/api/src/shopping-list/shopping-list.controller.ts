import { Controller, Get, HttpCode, Inject, Post, Query } from '@nestjs/common';
import {
  shoppingListQuerySchema,
  type ShoppingList,
  type ShoppingListQuery,
} from '@planner/shared';
import {
  CurrentMember,
  type Member,
} from '../auth/current-member.decorator.js';
import { ShoppingListService } from './shopping-list.service.js';

@Controller('shopping-list')
export class ShoppingListController {
  constructor(
    @Inject(ShoppingListService)
    private readonly shoppingList: ShoppingListService,
  ) {}

  @Get()
  get(
    @CurrentMember() { householdId }: Member,
    @Query({ schema: shoppingListQuerySchema }) { from }: ShoppingListQuery,
  ): Promise<ShoppingList> {
    return this.shoppingList.forWeek(householdId, from);
  }

  @Post('email')
  @HttpCode(204)
  async email(
    @CurrentMember() member: Member,
    @Query({ schema: shoppingListQuerySchema }) { from }: ShoppingListQuery,
  ): Promise<void> {
    const list = await this.shoppingList.forWeek(member.householdId, from);
    await this.shoppingList.email(list, member);
  }
}
