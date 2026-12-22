import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { AppConfig } from '../config/app-config.js';
import { DATABASE, type Database } from '../database/database.js';
import { HouseholdsModule } from '../households/households.module.js';
import { HouseholdsService } from '../households/households.service.js';
import { AUTH, createAuth } from './auth.factory.js';
import { MailModule } from '../mail/mail.module.js';
import { AuthGuard } from './auth.guard.js';
import { PasswordResetMailer } from './password-reset-mailer.js';

@Module({
  imports: [HouseholdsModule, MailModule],
  providers: [
    PasswordResetMailer,
    {
      provide: AUTH,
      inject: [DATABASE, AppConfig, HouseholdsService, PasswordResetMailer],
      useFactory: (
        db: Database,
        config: AppConfig,
        households: HouseholdsService,
        passwordReset: PasswordResetMailer,
      ) =>
        createAuth(
          db,
          config,
          (email) => households.mayRegister(email),
          passwordReset,
        ),
    },
    { provide: APP_GUARD, useClass: AuthGuard },
  ],
  exports: [AUTH],
})
export class AuthModule {}
