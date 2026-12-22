import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { AppConfig } from '../config/app-config.js';
import { DATABASE, type Database } from '../database/database.js';
import { HouseholdsModule } from '../households/households.module.js';
import { HouseholdsService } from '../households/households.service.js';
import { AUTH, createAuth } from './auth.factory.js';
import { AuthGuard } from './auth.guard.js';

@Module({
  imports: [HouseholdsModule],
  providers: [
    {
      provide: AUTH,
      inject: [DATABASE, AppConfig, HouseholdsService],
      useFactory: (
        db: Database,
        config: AppConfig,
        households: HouseholdsService,
      ) => createAuth(db, config, (email) => households.mayRegister(email)),
    },
    { provide: APP_GUARD, useClass: AuthGuard },
  ],
  exports: [AUTH],
})
export class AuthModule {}
