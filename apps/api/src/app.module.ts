import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module.js';
import { ConfigModule } from './config/config.module.js';
import { DatabaseModule } from './database/database.module.js';
import { HealthController } from './health.controller.js';
import { HouseholdsModule } from './households/households.module.js';
import { MealsModule } from './meals/meals.module.js';
import { NutritionModule } from './nutrition/nutrition.module.js';
import { PlannedMealsModule } from './planned-meals/planned-meals.module.js';
import { ShoppingListModule } from './shopping-list/shopping-list.module.js';
import { WeeklyEmailModule } from './weekly-email/weekly-email.module.js';

@Module({
  imports: [
    ConfigModule,
    DatabaseModule,
    AuthModule,
    HouseholdsModule,
    NutritionModule,
    MealsModule,
    PlannedMealsModule,
    ShoppingListModule,
    WeeklyEmailModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
