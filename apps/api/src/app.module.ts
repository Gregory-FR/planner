import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module.js';
import { ConfigModule } from './config/config.module.js';
import { DatabaseModule } from './database/database.module.js';
import { HealthController } from './health.controller.js';
import { HouseholdsModule } from './households/households.module.js';
import { NutritionModule } from './nutrition/nutrition.module.js';

@Module({
  imports: [ConfigModule, DatabaseModule, AuthModule, HouseholdsModule, NutritionModule],
  controllers: [HealthController],
})
export class AppModule {}
