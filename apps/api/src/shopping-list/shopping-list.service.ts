import {
  Inject,
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';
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

  /** For people waiting on the result, so it never claims a logged email went out. */
  async emailNow(
    householdId: string,
    from: string,
    recipient: { email: string; name: string },
  ): Promise<void> {
    if (!this.mailer.delivers) {
      throw new ServiceUnavailableException('Email is not set up yet');
    }
    await this.email(await this.forWeek(householdId, from), recipient);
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
