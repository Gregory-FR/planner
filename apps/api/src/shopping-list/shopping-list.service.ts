import { Inject, Injectable } from '@nestjs/common';
import { weekFrom, type ShoppingList } from '@planner/shared';
import { AppConfig } from '../config/app-config.js';
import { Mailer } from '../mail/mailer.js';
import { PlannedMealsService } from '../planned-meals/planned-meals.service.js';
import { buildShoppingItems } from './build-shopping-list.js';
import { shoppingListEmail } from './shopping-list-email.js';

@Injectable()
export class ShoppingListService {
  constructor(
    @Inject(PlannedMealsService)
    private readonly plannedMeals: PlannedMealsService,
    @Inject(Mailer) private readonly mailer: Mailer,
    @Inject(AppConfig) private readonly config: AppConfig,
  ) {}

  /** Everything needed for the seven days that start on `from`. */
  async forWeek(householdId: string, from: string): Promise<ShoppingList> {
    const range = weekFrom(from);
    const planned = await this.plannedMeals.list(householdId, range);
    return {
      ...range,
      items: buildShoppingItems(planned.flatMap((meal) => meal.ingredients)),
    };
  }

  email(
    list: ShoppingList,
    recipient: { email: string; name: string },
  ): Promise<void> {
    return this.mailer.send(
      shoppingListEmail(list, recipient, this.config.env.APP_URL),
    );
  }
}
