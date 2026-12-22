import { Module } from '@nestjs/common';
import { MailModule } from '../mail/mail.module.js';
import { PlannedMealsModule } from '../planned-meals/planned-meals.module.js';
import { ShoppingListController } from './shopping-list.controller.js';
import { ShoppingListService } from './shopping-list.service.js';

@Module({
  imports: [MailModule, PlannedMealsModule],
  controllers: [ShoppingListController],
  providers: [ShoppingListService],
  exports: [ShoppingListService],
})
export class ShoppingListModule {}
