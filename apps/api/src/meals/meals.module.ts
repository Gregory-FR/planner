import { Module } from '@nestjs/common';
import { DrizzleMealsRepository } from './drizzle-meals.repository.js';
import { MealsController } from './meals.controller.js';
import { MealsRepository } from './meals.repository.js';
import { MealsService } from './meals.service.js';

@Module({
  controllers: [MealsController],
  providers: [
    MealsService,
    { provide: MealsRepository, useClass: DrizzleMealsRepository },
  ],
  exports: [MealsService],
})
export class MealsModule {}
