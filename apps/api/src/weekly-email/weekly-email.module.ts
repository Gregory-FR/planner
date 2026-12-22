import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { HouseholdsModule } from '../households/households.module.js';
import { ShoppingListModule } from '../shopping-list/shopping-list.module.js';
import { DrizzleWeeklyEmailRepository } from './drizzle-weekly-email.repository.js';
import { WeeklyEmailRepository } from './weekly-email.repository.js';
import { WeeklyEmailScheduler } from './weekly-email.scheduler.js';
import { WeeklyEmailService } from './weekly-email.service.js';

@Module({
  imports: [ScheduleModule.forRoot(), HouseholdsModule, ShoppingListModule],
  providers: [
    WeeklyEmailService,
    WeeklyEmailScheduler,
    { provide: WeeklyEmailRepository, useClass: DrizzleWeeklyEmailRepository },
  ],
})
export class WeeklyEmailModule {}
