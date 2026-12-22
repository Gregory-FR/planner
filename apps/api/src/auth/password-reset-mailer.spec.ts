import { AppConfig } from '../config/app-config.js';
import type { Mailer } from '../mail/mailer.js';
import { PasswordResetMailer } from './password-reset-mailer.js';

describe('PasswordResetMailer', () => {
  const make = (NODE_ENV: string, delivers: boolean) =>
    new PasswordResetMailer(
      { delivers } as Mailer,
      AppConfig.fromEnv({
        NODE_ENV,
        DATABASE_URL: 'x',
        AUTH_SECRET: 'x'.repeat(32),
        SIGNUP_ALLOWED_EMAILS: '*',
      }),
    );

  it('is off in production without a mail server, so links stay out of logs', () => {
    expect(make('production', false).isAvailable).toBe(false);
    expect(make('production', true).isAvailable).toBe(true);
    expect(make('development', false).isAvailable).toBe(true);
  });
});
