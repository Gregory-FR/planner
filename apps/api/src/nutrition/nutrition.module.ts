import { Module } from '@nestjs/common';
import { AppConfig } from '../config/app-config.js';
import { CalorieDatabase } from './calorie-database.js';
import { EmptyCalorieDatabase } from './empty-calorie-database.js';
import type { FoodInterpreter } from './food-interpreter.js';
import { GeminiFoodInterpreter } from './gemini-food-interpreter.js';
import { NutritionController } from './nutrition.controller.js';
import { FOOD_INTERPRETERS, NutritionService } from './nutrition.service.js';
import { RuleBasedFoodInterpreter } from './rule-based-food-interpreter.js';
import { UsdaCalorieDatabase } from './usda-calorie-database.js';

@Module({
  controllers: [NutritionController],
  providers: [
    NutritionService,
    {
      provide: FOOD_INTERPRETERS,
      inject: [AppConfig],
      useFactory: ({ env }: AppConfig): FoodInterpreter[] => [
        ...(env.GEMINI_API_KEY
          ? [new GeminiFoodInterpreter(env.GEMINI_API_KEY, env.GEMINI_MODEL)]
          : []),
        new RuleBasedFoodInterpreter(),
      ],
    },
    {
      provide: CalorieDatabase,
      inject: [AppConfig],
      useFactory: ({ env }: AppConfig): CalorieDatabase =>
        env.USDA_API_KEY
          ? new UsdaCalorieDatabase(env.USDA_API_KEY)
          : new EmptyCalorieDatabase(),
    },
  ],
})
export class NutritionModule {}
