import { Module } from '@nestjs/common';
import { MailModule } from '../mail/mail.module.js';
import { DrizzleHouseholdsRepository } from './drizzle-households.repository.js';
import { HouseholdsController } from './households.controller.js';
import { HouseholdsRepository } from './households.repository.js';
import { HouseholdsService } from './households.service.js';

@Module({
  imports: [MailModule],
  controllers: [HouseholdsController],
  providers: [
    HouseholdsService,
    { provide: HouseholdsRepository, useClass: DrizzleHouseholdsRepository },
  ],
  exports: [HouseholdsService, HouseholdsRepository],
})
export class HouseholdsModule {}
