import { Module } from '@nestjs/common';
import { AppConfig } from '../config/app-config.js';
import { LogMailer } from './log.mailer.js';
import { Mailer } from './mailer.js';
import { SmtpMailer } from './smtp.mailer.js';

@Module({
  providers: [
    {
      provide: Mailer,
      inject: [AppConfig],
      useFactory: ({ env }: AppConfig): Mailer =>
        env.SMTP_URL
          ? new SmtpMailer(env.SMTP_URL, env.MAIL_FROM)
          : new LogMailer(),
    },
  ],
  exports: [Mailer],
})
export class MailModule {}
