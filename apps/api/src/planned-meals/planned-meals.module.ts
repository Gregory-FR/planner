import { Module } from '@nestjs/common';
import { MealsModule } from '../meals/meals.module.js';
import { DrizzlePlannedMealsRepository } from './drizzle-planned-meals.repository.js';
import { PlannedMealsController } from './planned-meals.controller.js';
import { PlannedMealsRepository } from './planned-meals.repository.js';
import { PlannedMealsService } from './planned-meals.service.js';

@Module({
  imports: [MealsModule],
  controllers: [PlannedMealsController],
  providers: [
    PlannedMealsService,
    {
      provide: PlannedMealsRepository,
      useClass: DrizzlePlannedMealsRepository,
    },
  ],
  exports: [PlannedMealsService],
})
export class PlannedMealsModule {}
