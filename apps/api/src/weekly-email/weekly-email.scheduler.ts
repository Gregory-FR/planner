import { Inject, Injectable } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { WeeklyEmailService } from './weekly-email.service.js';

@Injectable()
export class WeeklyEmailScheduler {
  constructor(
    @Inject(WeeklyEmailService)
    private readonly weeklyEmail: WeeklyEmailService,
  ) {}

  /** Checks often, so an email missed during a restart still goes out. */
  @Cron('*/10 * * * *')
  async run(): Promise<void> {
    await this.weeklyEmail.sendDue(new Date());
  }
}
